import {
  Inject,
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import {
  DRIZZLE_DATABASE,
  type PostgresJsDatabase,
} from '@lark-apaas/fullstack-nestjs-core';
import { eq, and, inArray, desc } from 'drizzle-orm';

import { buildingAuthorization, building } from '@server/database/schema';
import type {
  AuthorizationItem,
  AuthorizationListResponse,
  CreateAuthorizationRequest,
  DeleteAuthorizationResponse,
  UpdatePushRequest,
  UpdatePushResponse,
} from '@shared/api.interface';

interface AuthorizationRow {
  id: string;
  buildingId: string;
  manager: string;
  pushEnabled: boolean;
  createdAt: Date;
}

interface BuildingNameRow {
  id: string;
  name: string;
}

@Injectable()
export class AuthorizationService {
  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  async listAuthorizations(): Promise<AuthorizationListResponse> {
    const rows: AuthorizationRow[] = await this.db
      .select({
        id: buildingAuthorization.id,
        buildingId: buildingAuthorization.buildingId,
        manager: buildingAuthorization.manager,
        pushEnabled: buildingAuthorization.pushEnabled,
        createdAt: buildingAuthorization.createdAt,
      })
      .from(buildingAuthorization)
      .orderBy(desc(buildingAuthorization.createdAt));

    const buildingIds: string[] = rows.map((r: AuthorizationRow) => r.buildingId);
    const nameMap = new Map<string, string>();
    if (buildingIds.length > 0) {
      const buildings: BuildingNameRow[] = await this.db
        .select({ id: building.id, name: building.name })
        .from(building)
        .where(inArray(building.id, buildingIds));
      for (const b of buildings) {
        nameMap.set(b.id, b.name);
      }
    }

    const items: AuthorizationItem[] = rows.map((r: AuthorizationRow) => ({
      id: r.id,
      buildingId: r.buildingId,
      buildingName: nameMap.get(r.buildingId) ?? '',
      managerUserId: r.manager,
      managerName: '',
      pushEnabled: r.pushEnabled,
      authorizedAt: r.createdAt.toISOString(),
    }));

    return { items };
  }

  async createAuthorization(
    dto: CreateAuthorizationRequest,
  ): Promise<AuthorizationItem> {
    const buildingId: string = (dto.buildingId ?? '').trim();
    const managerUserId: string = (dto.managerUserId ?? '').trim();

    if (!buildingId || !managerUserId) {
      throw new BadRequestException('Building and manager are both required');
    }

    const buildings: BuildingNameRow[] = await this.db
      .select({ id: building.id, name: building.name })
      .from(building)
      .where(eq(building.id, buildingId));
    if (buildings.length === 0) {
      throw new NotFoundException('Building not found');
    }

    const existing: { id: string }[] = await this.db
      .select({ id: buildingAuthorization.id })
      .from(buildingAuthorization)
      .where(
        and(
          eq(buildingAuthorization.buildingId, buildingId),
          eq(buildingAuthorization.manager, managerUserId),
        ),
      );
    if (existing.length > 0) {
      throw new ConflictException('This building is already authorized to this manager');
    }

    const inserted: AuthorizationRow[] = await this.db
      .insert(buildingAuthorization)
      .values({
        buildingId,
        manager: managerUserId,
        pushEnabled: true,
      })
      .returning({
        id: buildingAuthorization.id,
        buildingId: buildingAuthorization.buildingId,
        manager: buildingAuthorization.manager,
        pushEnabled: buildingAuthorization.pushEnabled,
        createdAt: buildingAuthorization.createdAt,
      });

    const row: AuthorizationRow = inserted[0];
    return {
      id: row.id,
      buildingId: row.buildingId,
      buildingName: buildings[0].name,
      managerUserId: row.manager,
      managerName: '',
      pushEnabled: row.pushEnabled,
      authorizedAt: row.createdAt.toISOString(),
    };
  }

  async deleteAuthorization(id: string): Promise<DeleteAuthorizationResponse> {
    const deleted: { id: string }[] = await this.db
      .delete(buildingAuthorization)
      .where(eq(buildingAuthorization.id, id))
      .returning({ id: buildingAuthorization.id });
    if (deleted.length === 0) {
      throw new NotFoundException('Authorization record not found');
    }
    return { success: true };
  }

  async updatePush(
    id: string,
    dto: UpdatePushRequest,
  ): Promise<UpdatePushResponse> {
    const updated: { id: string; pushEnabled: boolean }[] = await this.db
      .update(buildingAuthorization)
      .set({ pushEnabled: dto.pushEnabled })
      .where(eq(buildingAuthorization.id, id))
      .returning({
        id: buildingAuthorization.id,
        pushEnabled: buildingAuthorization.pushEnabled,
      });
    if (updated.length === 0) {
      throw new NotFoundException('Authorization record not found');
    }
    return { id: updated[0].id, pushEnabled: updated[0].pushEnabled };
  }
}

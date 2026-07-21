import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  DRIZZLE_DATABASE,
  type PostgresJsDatabase,
} from '@lark-apaas/fullstack-nestjs-core';
import { eq, inArray, and } from 'drizzle-orm';
import {
  building,
  floor,
  area,
  sensor,
  sensorReading,
  alarm,
  buildingAuthorization,
} from '@server/database/schema';
import type {
  BuildingListResponse,
  BuildingListItem,
  BuildingOptionListResponse,
  BuildingOverview,
  FloorListResponse,
  FloorItem,
  AreaSummary,
  SensorListResponse,
  SensorSummary,
  SensorDetail,
  StatusLevel,
} from '@shared/api.interface';

type SensorReadingRow = typeof sensorReading.$inferSelect;

const STATUS_PRECEDENCE: Record<StatusLevel, number> = {
  normal: 0,
  warning: 1,
  alarm: 2,
};

function toStatusLevel(value: string | null | undefined): StatusLevel {
  if (value === 'warning' || value === 'alarm') return value;
  return 'normal';
}

function worstStatus(statuses: StatusLevel[]): StatusLevel {
  let worst: StatusLevel = 'normal';
  for (const s of statuses) {
    if (STATUS_PRECEDENCE[s] > STATUS_PRECEDENCE[worst]) worst = s;
  }
  return worst;
}

@Injectable()
export class BuildingService {
  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  async listBuildings(userId: string): Promise<BuildingListResponse> {
    const auths = await this.db
      .select({ buildingId: buildingAuthorization.buildingId })
      .from(buildingAuthorization)
      .where(eq(buildingAuthorization.manager, userId));

    const buildingIds: string[] = auths.map((a: { buildingId: string }) => a.buildingId);
    if (buildingIds.length === 0) {
      return { items: [] };
    }

    const buildings = await this.db
      .select()
      .from(building)
      .where(inArray(building.id, buildingIds));

    const pendingAlarms = await this.db
      .select({ buildingId: alarm.buildingId })
      .from(alarm)
      .where(
        and(
          inArray(alarm.buildingId, buildingIds),
          eq(alarm.status, 'pending'),
        ),
      );

    const alarmCountMap = new Map<string, number>();
    for (const row of pendingAlarms) {
      alarmCountMap.set(
        row.buildingId,
        (alarmCountMap.get(row.buildingId) ?? 0) + 1,
      );
    }

    const items: BuildingListItem[] = buildings.map(
      (b: typeof building.$inferSelect) => ({
        id: b.id,
        name: b.name,
        location: b.location,
        status: toStatusLevel(b.status),
        alarmCount: alarmCountMap.get(b.id) ?? 0,
      }),
    );

    return { items };
  }

  async listAllBuildings(): Promise<BuildingOptionListResponse> {
    const buildings = await this.db.select().from(building);
    return {
      items: buildings.map((b: typeof building.$inferSelect) => ({
        id: b.id,
        name: b.name,
        location: b.location,
      })),
    };
  }

  async getBuilding(id: string): Promise<BuildingOverview> {
    const rows = await this.db
      .select()
      .from(building)
      .where(eq(building.id, id));
    const target = rows[0];
    if (!target) {
      throw new NotFoundException('Building not found');
    }

    const sensorIds = await this.collectSensorIds(id);

    let updatedAt: string = target.updatedAt.toISOString();
    if (sensorIds.length > 0) {
      const readings = await this.db
        .select({ recordedAt: sensorReading.recordedAt })
        .from(sensorReading)
        .where(inArray(sensorReading.sensorId, sensorIds));
      let latest: Date | null = null;
      for (const r of readings) {
        if (!latest || r.recordedAt.getTime() > latest.getTime()) {
          latest = r.recordedAt;
        }
      }
      if (latest) updatedAt = latest.toISOString();
    }

    return {
      id: target.id,
      name: target.name,
      status: toStatusLevel(target.status),
      sensorCount: sensorIds.length,
      updatedAt,
    };
  }

  async getFloors(buildingId: string): Promise<FloorListResponse> {
    const floors = await this.db
      .select()
      .from(floor)
      .where(eq(floor.buildingId, buildingId));
    if (floors.length === 0) {
      return { items: [] };
    }

    const sortedFloors = [...floors].sort(
      (a: typeof floor.$inferSelect, b: typeof floor.$inferSelect) =>
        a.levelOrder - b.levelOrder,
    );
    const floorIds: string[] = sortedFloors.map(
      (f: typeof floor.$inferSelect) => f.id,
    );

    const areas = await this.db
      .select()
      .from(area)
      .where(inArray(area.floorId, floorIds));
    const areaIds: string[] = areas.map(
      (a: typeof area.$inferSelect) => a.id,
    );

    const sensors =
      areaIds.length > 0
        ? await this.db
            .select()
            .from(sensor)
            .where(inArray(sensor.areaId, areaIds))
        : [];
    const sensorIds: string[] = sensors.map(
      (s: typeof sensor.$inferSelect) => s.id,
    );

    const readings =
      sensorIds.length > 0
        ? await this.db
            .select()
            .from(sensorReading)
            .where(inArray(sensorReading.sensorId, sensorIds))
        : [];

    const readingStatusBySensor = new Map<string, StatusLevel>();
    for (const r of readings) {
      readingStatusBySensor.set(r.sensorId, toStatusLevel(r.status));
    }

    const sensorStatusByArea = new Map<string, StatusLevel[]>();
    for (const s of sensors) {
      const status = readingStatusBySensor.get(s.id) ?? 'normal';
      const list = sensorStatusByArea.get(s.areaId) ?? [];
      list.push(status);
      sensorStatusByArea.set(s.areaId, list);
    }

    const areasByFloor = new Map<string, AreaSummary[]>();
    const areaStatusMap = new Map<string, StatusLevel>();
    for (const a of areas) {
      const status = worstStatus(sensorStatusByArea.get(a.id) ?? []);
      areaStatusMap.set(a.id, status);
      const summary: AreaSummary = { id: a.id, name: a.name, status };
      const list = areasByFloor.get(a.floorId) ?? [];
      list.push(summary);
      areasByFloor.set(a.floorId, list);
    }

    const items: FloorItem[] = sortedFloors.map(
      (f: typeof floor.$inferSelect) => {
        const floorAreas = areasByFloor.get(f.id) ?? [];
        const floorStatus = worstStatus(
          floorAreas.map((a: AreaSummary) => a.status),
        );
        return {
          id: f.id,
          name: f.name,
          levelOrder: f.levelOrder,
          status: floorStatus,
          areas: floorAreas,
        };
      },
    );

    return { items };
  }

  async getAreaSensors(areaId: string): Promise<SensorListResponse> {
    const sensors = await this.db
      .select()
      .from(sensor)
      .where(eq(sensor.areaId, areaId));
    if (sensors.length === 0) {
      return { items: [] };
    }

    const sensorIds: string[] = sensors.map(
      (s: typeof sensor.$inferSelect) => s.id,
    );
    const readings = await this.db
      .select()
      .from(sensorReading)
      .where(inArray(sensorReading.sensorId, sensorIds));

    const readingMap = new Map<string, SensorReadingRow>();
    for (const r of readings) {
      readingMap.set(r.sensorId, r);
    }

    const items: SensorSummary[] = sensors.map(
      (s: typeof sensor.$inferSelect) => {
        const reading = readingMap.get(s.id);
        return {
          id: s.id,
          name: s.name,
          temperature: reading ? Number(reading.temperature) : 0,
          humidity: reading ? Number(reading.humidity) : 0,
          co2: reading ? Number(reading.co2) : 0,
          status: reading ? toStatusLevel(reading.status) : 'normal',
          recordedAt: reading
            ? reading.recordedAt.toISOString()
            : new Date(0).toISOString(),
        };
      },
    );

    return { items };
  }

  async getSensor(id: string): Promise<SensorDetail> {
    const rows = await this.db
      .select()
      .from(sensor)
      .where(eq(sensor.id, id));
    const target = rows[0];
    if (!target) {
      throw new NotFoundException('Sensor not found');
    }

    const readingRows = await this.db
      .select()
      .from(sensorReading)
      .where(eq(sensorReading.sensorId, id));
    const reading = readingRows[0];

    return {
      id: target.id,
      name: target.name,
      temperature: reading ? Number(reading.temperature) : 0,
      humidity: reading ? Number(reading.humidity) : 0,
      co2: reading ? Number(reading.co2) : 0,
      pm25: reading ? Number(reading.pm25) : 0,
      tvoc: reading ? Number(reading.tvoc) : 0,
      status: reading ? toStatusLevel(reading.status) : 'normal',
      recordedAt: reading
        ? reading.recordedAt.toISOString()
        : new Date(0).toISOString(),
    };
  }

  private async collectSensorIds(buildingId: string): Promise<string[]> {
    const floors = await this.db
      .select({ id: floor.id })
      .from(floor)
      .where(eq(floor.buildingId, buildingId));
    const floorIds: string[] = floors.map((f: { id: string }) => f.id);
    if (floorIds.length === 0) return [];

    const areas = await this.db
      .select({ id: area.id })
      .from(area)
      .where(inArray(area.floorId, floorIds));
    const areaIds: string[] = areas.map((a: { id: string }) => a.id);
    if (areaIds.length === 0) return [];

    const sensors = await this.db
      .select({ id: sensor.id })
      .from(sensor)
      .where(inArray(sensor.areaId, areaIds));
    return sensors.map((s: { id: string }) => s.id);
  }
}

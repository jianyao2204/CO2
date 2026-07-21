import { Injectable, Inject, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import {
  DRIZZLE_DATABASE,
  type PostgresJsDatabase,
} from '@lark-apaas/fullstack-nestjs-core';
import { eq, inArray, desc, asc } from 'drizzle-orm';
import {
  alarm,
  building,
  area,
  sensor,
  floor,
  buildingAuthorization,
} from '@server/database/schema';
import type {
  AlarmListResponse,
  AlarmListItem,
  AlarmDetail,
  HandleAlarmRequest,
  HandleAlarmResponse,
  CreateAlarmRequest,
  CreateAlarmResponse,
  AlarmSeverity,
  AlarmStatus,
  SensorMetric,
} from '@shared/api.interface';

import { AlarmNotifyService } from './alarm-notify.service';

const METRIC_LABEL: Record<SensorMetric, string> = {
  temperature: 'Temperature',
  humidity: 'Humidity',
  co2: 'CO2',
  pm25: 'PM2.5',
  tvoc: 'TVOC',
};

const SEVERITY_ORDER: Record<AlarmSeverity, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

interface AlarmRow {
  id: string;
  buildingId: string;
  areaId: string;
  sensorId: string;
  metric: string;
  value: string;
  unit: string;
  severity: string;
  status: string;
  triggeredAt: Date;
  handler: string | null;
  handledAt: Date | null;
  handleResult: string | null;
  handleNote: string | null;
  pushed: boolean;
}

@Injectable()
export class AlarmService {
  private readonly logger = new Logger(AlarmService.name);

  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
    private readonly alarmNotifyService: AlarmNotifyService,
  ) {}

  private async resolveNames(rows: AlarmRow[]): Promise<{
    buildingNames: Map<string, string>;
    areaNames: Map<string, string>;
    sensorNames: Map<string, string>;
  }> {
    const buildingIds = [...new Set(rows.map((r) => r.buildingId))];
    const areaIds = [...new Set(rows.map((r) => r.areaId))];
    const sensorIds = [...new Set(rows.map((r) => r.sensorId))];

    const buildingNames = new Map<string, string>();
    const areaNames = new Map<string, string>();
    const sensorNames = new Map<string, string>();

    if (buildingIds.length > 0) {
      const bs = await this.db
        .select({ id: building.id, name: building.name })
        .from(building)
        .where(inArray(building.id, buildingIds));
      for (const b of bs) buildingNames.set(b.id, b.name);
    }
    if (areaIds.length > 0) {
      const as = await this.db
        .select({ id: area.id, name: area.name })
        .from(area)
        .where(inArray(area.id, areaIds));
      for (const a of as) areaNames.set(a.id, a.name);
    }
    if (sensorIds.length > 0) {
      const ss = await this.db
        .select({ id: sensor.id, name: sensor.name })
        .from(sensor)
        .where(inArray(sensor.id, sensorIds));
      for (const s of ss) sensorNames.set(s.id, s.name);
    }

    return { buildingNames, areaNames, sensorNames };
  }

  async listPending(): Promise<AlarmListResponse> {
    const rows = (await this.db
      .select()
      .from(alarm)
      .where(eq(alarm.status, 'pending'))
      .orderBy(asc(alarm.severity), desc(alarm.triggeredAt))) as AlarmRow[];

    const { buildingNames, areaNames, sensorNames } =
      await this.resolveNames(rows);

    const items: AlarmListItem[] = rows
      .map((r) => ({
        id: r.id,
        buildingName: buildingNames.get(r.buildingId) ?? 'Unknown building',
        areaName: areaNames.get(r.areaId) ?? 'Unknown area',
        sensorName: sensorNames.get(r.sensorId) ?? 'Unknown sensor',
        metric: r.metric as SensorMetric,
        value: Number(r.value),
        unit: r.unit,
        severity: r.severity as AlarmSeverity,
        triggeredAt: r.triggeredAt.toISOString(),
      }))
      .sort((a, b) => {
        const s = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
        if (s !== 0) return s;
        return (
          new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime()
        );
      });

    return { items, pendingTotal: items.length };
  }

  async getAlarm(id: string): Promise<AlarmDetail> {
    const rows = (await this.db
      .select()
      .from(alarm)
      .where(eq(alarm.id, id))) as AlarmRow[];
    const row = rows[0];
    if (!row) throw new NotFoundException('Alarm not found');

    const { buildingNames, areaNames, sensorNames } = await this.resolveNames([
      row,
    ]);

    return {
      id: row.id,
      buildingName: buildingNames.get(row.buildingId) ?? 'Unknown building',
      areaName: areaNames.get(row.areaId) ?? 'Unknown area',
      sensorName: sensorNames.get(row.sensorId) ?? 'Unknown sensor',
      metric: row.metric as SensorMetric,
      value: Number(row.value),
      unit: row.unit,
      severity: row.severity as AlarmSeverity,
      status: row.status as AlarmStatus,
      triggeredAt: row.triggeredAt.toISOString(),
      handlerName: row.handler ?? undefined,
      handledAt: row.handledAt ? row.handledAt.toISOString() : undefined,
      handleResult: row.handleResult ?? undefined,
      handleNote: row.handleNote ?? undefined,
    };
  }

  async handleAlarm(
    id: string,
    userId: string,
    dto: HandleAlarmRequest,
  ): Promise<HandleAlarmResponse> {
    if (!dto.handleNote || dto.handleNote.trim() === '') {
      throw new BadRequestException('Handling notes cannot be empty');
    }
    const updated = await this.db
      .update(alarm)
      .set({
        status: 'handled',
        handler: userId,
        handledAt: new Date(),
        handleResult: dto.handleResult,
        handleNote: dto.handleNote,
        updatedAt: new Date(),
      })
      .where(eq(alarm.id, id))
      .returning({ id: alarm.id });
    if (updated.length === 0) throw new NotFoundException('Alarm not found');
    return { id: updated[0].id, status: 'handled' };
  }

  async createAlarm(
    dto: CreateAlarmRequest,
    baseUrl: string,
  ): Promise<CreateAlarmResponse> {
    const sensorRows = await this.db
      .select({ id: sensor.id, name: sensor.name, areaId: sensor.areaId })
      .from(sensor)
      .where(eq(sensor.id, dto.sensorId));
    const sensorRow = sensorRows[0];
    if (!sensorRow) throw new NotFoundException('Sensor not found');

    const areaRows = await this.db
      .select({ id: area.id, name: area.name, floorId: area.floorId })
      .from(area)
      .where(eq(area.id, sensorRow.areaId));
    const areaRow = areaRows[0];
    if (!areaRow) throw new NotFoundException('Area not found');

    const buildingId = await this.resolveBuildingId(areaRow.floorId);
    const buildingName = await this.resolveBuildingName(buildingId);

    const inserted = await this.db
      .insert(alarm)
      .values({
        buildingId,
        areaId: areaRow.id,
        sensorId: sensorRow.id,
        metric: dto.metric,
        value: String(dto.value),
        unit: dto.unit,
        severity: dto.severity,
        status: 'pending',
        pushed: false,
      })
      .returning({ id: alarm.id, triggeredAt: alarm.triggeredAt });
    const created = inserted[0];

    const pushed = await this.pushNotify({
      alarmId: created.id,
      buildingId,
      buildingName,
      monitoringPoint: `${areaRow.name} · ${sensorRow.name}`,
      metric: dto.metric,
      value: dto.value,
      unit: dto.unit,
      triggeredAt: created.triggeredAt,
      baseUrl,
    });

    if (pushed) {
      await this.db
        .update(alarm)
        .set({ pushed: true })
        .where(eq(alarm.id, created.id));
    }

    return { id: created.id, pushed };
  }

  private async resolveBuildingId(floorId: string): Promise<string> {
    const rows = await this.db
      .select({ buildingId: floor.buildingId })
      .from(floor)
      .where(eq(floor.id, floorId));
    if (!rows[0]) throw new NotFoundException('Floor not found');
    return rows[0].buildingId;
  }

  private async resolveBuildingName(buildingId: string): Promise<string> {
    const rows = await this.db
      .select({ name: building.name })
      .from(building)
      .where(eq(building.id, buildingId));
    return rows[0]?.name ?? 'Unknown building';
  }

  private async pushNotify(params: {
    alarmId: string;
    buildingId: string;
    buildingName: string;
    monitoringPoint: string;
    metric: SensorMetric;
    value: number;
    unit: string;
    triggeredAt: Date;
    baseUrl: string;
  }): Promise<boolean> {
    const authRows = await this.db
      .select({
        manager: buildingAuthorization.manager,
        pushEnabled: buildingAuthorization.pushEnabled,
      })
      .from(buildingAuthorization)
      .where(eq(buildingAuthorization.buildingId, params.buildingId));

    const receivers = authRows
      .filter((r) => r.pushEnabled)
      .map((r) => r.manager);

    if (receivers.length === 0) return false;

    return this.alarmNotifyService.notify({
      building: params.buildingName,
      monitoringPoint: params.monitoringPoint,
      indicator: METRIC_LABEL[params.metric] ?? params.metric,
      actualValue: `${params.value}${params.unit}`,
      triggerTime: params.triggeredAt.toLocaleString('en-US'),
      receiverUserIds: receivers,
      detailUrl: `${params.baseUrl}/alarms/${params.alarmId}`,
    });
  }
}

/* 前后端共享的类型定义 */

export type StatusLevel = 'normal' | 'warning' | 'alarm';
export type AlarmSeverity = 'low' | 'medium' | 'high';
export type AlarmStatus = 'pending' | 'handled' | 'recovered';
export type SensorMetric = 'temperature' | 'humidity' | 'co2' | 'pm25' | 'tvoc';

/* ============ 楼栋 Building ============ */

// GET /api/buildings —— 当前用户被授权可访问的楼栋
export interface BuildingListItem {
  id: string;
  name: string;
  location: string;
  status: StatusLevel;
  alarmCount: number;
}

export interface BuildingListResponse {
  items: BuildingListItem[];
}

// GET /api/buildings/all —— 全部楼栋（授权表单选择用）
export interface BuildingOption {
  id: string;
  name: string;
  location: string;
}

export interface BuildingOptionListResponse {
  items: BuildingOption[];
}

// GET /api/buildings/:id —— 楼栋概览
export interface BuildingOverview {
  id: string;
  name: string;
  status: StatusLevel;
  sensorCount: number;
  updatedAt: string;
}

/* ============ 楼层 Floor / 区域 Area ============ */

export interface AreaSummary {
  id: string;
  name: string;
  status: StatusLevel;
}

export interface FloorItem {
  id: string;
  name: string;
  levelOrder: number;
  status: StatusLevel;
  areas: AreaSummary[];
}

// GET /api/buildings/:id/floors
export interface FloorListResponse {
  items: FloorItem[];
}

/* ============ 传感器 Sensor ============ */

// GET /api/areas/:id/sensors —— 区域下传感器及核心三指标
export interface SensorSummary {
  id: string;
  name: string;
  temperature: number;
  humidity: number;
  co2: number;
  status: StatusLevel;
  recordedAt: string;
}

export interface SensorListResponse {
  items: SensorSummary[];
}

// GET /api/sensors/:id —— 单传感器完整指标
export interface SensorDetail {
  id: string;
  name: string;
  temperature: number;
  humidity: number;
  co2: number;
  pm25: number;
  tvoc: number;
  status: StatusLevel;
  recordedAt: string;
}

/* ============ 报警 Alarm ============ */

// GET /api/alarms?status=pending —— 待处理报警列表
export interface AlarmListItem {
  id: string;
  buildingName: string;
  areaName: string;
  sensorName: string;
  metric: SensorMetric;
  value: number;
  unit: string;
  severity: AlarmSeverity;
  triggeredAt: string;
}

export interface AlarmListResponse {
  items: AlarmListItem[];
  pendingTotal: number;
}

// GET /api/alarms/:id —— 报警详情（含处理记录）
export interface AlarmDetail {
  id: string;
  buildingName: string;
  areaName: string;
  sensorName: string;
  metric: SensorMetric;
  value: number;
  unit: string;
  severity: AlarmSeverity;
  status: AlarmStatus;
  triggeredAt: string;
  handlerName?: string;
  handledAt?: string;
  handleResult?: string;
  handleNote?: string;
}

// POST /api/alarms/:id/handle
export interface HandleAlarmRequest {
  handleResult: string;
  handleNote: string;
}

export interface HandleAlarmResponse {
  id: string;
  status: AlarmStatus;
}

// POST /api/alarms —— 触发报警
export interface CreateAlarmRequest {
  sensorId: string;
  metric: SensorMetric;
  value: number;
  unit: string;
  severity: AlarmSeverity;
}

export interface CreateAlarmResponse {
  id: string;
  pushed: boolean;
}

/* ============ 楼栋授权 BuildingAuthorization ============ */

export interface AuthorizationItem {
  id: string;
  buildingId: string;
  buildingName: string;
  managerUserId: string;
  managerName: string;
  pushEnabled: boolean;
  authorizedAt: string;
}

// GET /api/authorizations
export interface AuthorizationListResponse {
  items: AuthorizationItem[];
}

// POST /api/authorizations
export interface CreateAuthorizationRequest {
  buildingId: string;
  managerUserId: string;
}

// DELETE /api/authorizations/:id
export interface DeleteAuthorizationResponse {
  success: boolean;
}

// PATCH /api/authorizations/:id/push
export interface UpdatePushRequest {
  pushEnabled: boolean;
}

export interface UpdatePushResponse {
  id: string;
  pushEnabled: boolean;
}

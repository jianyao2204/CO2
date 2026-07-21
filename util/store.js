/**
 * In-memory mock backend.
 *
 * Mirrors the shape and business rules of the NestJS server in /server:
 *  - buildings -> floors -> areas -> sensors -> readings
 *  - area/floor/building status = worst status of the sensors underneath
 *  - alarms with pending/handled lifecycle
 *
 * Every accessor returns a Promise so pages can `await` it exactly like the
 * real HTTP client — flipping config.useMock to false swaps in real requests
 * with no page-level changes.
 */

const app = getApp();

/* ----------------------------- seed data ----------------------------- */

const buildings = [
  { id: 'b1', name: 'Tower A · HQ', location: 'Chaoyang, Beijing' },
  { id: 'b2', name: 'R&D Center', location: 'Haidian, Beijing' },
  { id: 'b3', name: 'Logistics Warehouse', location: 'Yizhuang, Beijing' },
];

const floors = [
  { id: 'f1', buildingId: 'b1', name: 'F1 · Lobby', levelOrder: 1 },
  { id: 'f2', buildingId: 'b1', name: 'F2 · Office', levelOrder: 2 },
  { id: 'f3', buildingId: 'b1', name: 'F3 · Laboratory', levelOrder: 3 },
  { id: 'f4', buildingId: 'b2', name: 'F1 · Workshop', levelOrder: 1 },
  { id: 'f5', buildingId: 'b2', name: 'F2 · Design Studio', levelOrder: 2 },
  { id: 'f6', buildingId: 'b3', name: 'G · Storage', levelOrder: 1 },
];

const areas = [
  { id: 'a1', floorId: 'f1', name: 'Main Lobby' },
  { id: 'a2', floorId: 'f1', name: 'Reception' },
  { id: 'a3', floorId: 'f2', name: 'Open Office' },
  { id: 'a4', floorId: 'f2', name: 'Meeting Rooms' },
  { id: 'a5', floorId: 'f3', name: 'Chemistry Lab' },
  { id: 'a6', floorId: 'f3', name: 'Instrument Room' },
  { id: 'a7', floorId: 'f4', name: 'Assembly Line' },
  { id: 'a8', floorId: 'f5', name: 'Studio' },
  { id: 'a9', floorId: 'f6', name: 'Cold Storage' },
];

// sensor + its latest reading, flattened for convenience
const sensors = [
  s('s1', 'a1', 'Lobby-01', 22.4, 46, 620, 12, 0.28, 'normal'),
  s('s2', 'a1', 'Lobby-02', 22.9, 48, 680, 15, 0.31, 'normal'),
  s('s3', 'a2', 'Reception-01', 23.1, 44, 710, 14, 0.30, 'normal'),
  s('s4', 'a3', 'Office-01', 24.2, 41, 940, 33, 0.42, 'normal'),
  s('s5', 'a3', 'Office-03', 25.6, 39, 1180, 96, 0.61, 'warning'),
  s('s6', 'a4', 'Meeting-01', 24.8, 43, 1020, 28, 0.44, 'normal'),
  s('s7', 'a5', 'Lab-CO2-01', 27.9, 35, 1860, 71, 0.98, 'alarm'),
  s('s8', 'a5', 'Lab-CO2-02', 26.4, 37, 1240, 52, 0.72, 'warning'),
  s('s9', 'a6', 'Instrument-01', 21.8, 40, 560, 9, 0.22, 'normal'),
  s('s10', 'a7', 'Line-01', 26.1, 52, 890, 44, 0.55, 'normal'),
  s('s11', 'a7', 'Line-02', 28.3, 55, 1320, 61, 0.83, 'warning'),
  s('s12', 'a8', 'Studio-01', 23.5, 45, 700, 16, 0.29, 'normal'),
  s('s13', 'a9', 'Cold-01', 4.2, 78, 480, 7, 0.12, 'normal'),
];

function s(id, areaId, name, temperature, humidity, co2, pm25, tvoc, status) {
  return {
    id,
    areaId,
    name,
    temperature,
    humidity,
    co2,
    pm25,
    tvoc,
    status,
    recordedAt: minutesAgo(id.length * 3 + 4),
  };
}

// alarms — pending ones surface on the home screen; a handled one is kept
// so the alarm-detail "handling record" view can be demonstrated.
const alarms = [
  {
    id: 'al1',
    buildingId: 'b1',
    buildingName: 'Tower A · HQ',
    areaName: 'Chemistry Lab',
    sensorName: 'Lab-CO2-01',
    metric: 'co2',
    value: 1860,
    unit: 'ppm',
    severity: 'high',
    status: 'pending',
    triggeredAt: minutesAgo(18),
  },
  {
    id: 'al2',
    buildingId: 'b1',
    buildingName: 'Tower A · HQ',
    areaName: 'Open Office',
    sensorName: 'Office-03',
    metric: 'pm25',
    value: 96,
    unit: 'μg/m³',
    severity: 'medium',
    status: 'pending',
    triggeredAt: minutesAgo(52),
  },
  {
    id: 'al3',
    buildingId: 'b2',
    buildingName: 'R&D Center',
    areaName: 'Assembly Line',
    sensorName: 'Line-02',
    metric: 'temperature',
    value: 28.3,
    unit: '℃',
    severity: 'low',
    status: 'pending',
    triggeredAt: minutesAgo(133),
  },
  {
    id: 'al4',
    buildingId: 'b1',
    buildingName: 'Tower A · HQ',
    areaName: 'Meeting Rooms',
    sensorName: 'Meeting-01',
    metric: 'co2',
    value: 1420,
    unit: 'ppm',
    severity: 'medium',
    status: 'handled',
    triggeredAt: minutesAgo(360),
    handlerName: 'Field Operator',
    handledAt: minutesAgo(300),
    handleResult: 'adjusted',
    handleNote: 'Increased fresh-air intake on the AHU; CO₂ back under 900 ppm within 20 min.',
  },
];

// building authorizations (admin page). managerName is who receives pushes.
let authSeq = 3;
const authorizations = [
  {
    id: 'auth1',
    buildingId: 'b1',
    buildingName: 'Tower A · HQ',
    managerName: 'Field Operator',
    pushEnabled: true,
    authorizedAt: minutesAgo(60 * 24 * 5),
  },
  {
    id: 'auth2',
    buildingId: 'b2',
    buildingName: 'R&D Center',
    managerName: 'Zhang Wei',
    pushEnabled: true,
    authorizedAt: minutesAgo(60 * 24 * 2),
  },
  {
    id: 'auth3',
    buildingId: 'b3',
    buildingName: 'Logistics Warehouse',
    managerName: 'Li Na',
    pushEnabled: false,
    authorizedAt: minutesAgo(60 * 30),
  },
];

/* --------------------------- helpers --------------------------- */

function minutesAgo(m) {
  return new Date(Date.now() - m * 60 * 1000).toISOString();
}

const STATUS_RANK = { normal: 0, warning: 1, alarm: 2 };
function worst(list) {
  let w = 'normal';
  for (const st of list) {
    if (STATUS_RANK[st] > STATUS_RANK[w]) w = st;
  }
  return w;
}

function pendingCount(buildingId) {
  return alarms.filter((a) => a.buildingId === buildingId && a.status === 'pending').length;
}

function buildingStatus(buildingId) {
  const ids = sensors
    .filter((sn) => {
      const ar = areas.find((a) => a.id === sn.areaId);
      const fl = ar && floors.find((f) => f.id === ar.floorId);
      return fl && fl.buildingId === buildingId;
    })
    .map((sn) => sn.status);
  return worst(ids);
}

// resolve like a Promise, with a tiny delay to emulate the network
function resolve(data) {
  return new Promise((res) => {
    setTimeout(() => res(JSON.parse(JSON.stringify(data))), 120);
  });
}

/* --------------------------- API surface --------------------------- */

module.exports = {
  // GET /api/buildings
  getBuildings() {
    const items = buildings.map((b) => ({
      id: b.id,
      name: b.name,
      location: b.location,
      status: buildingStatus(b.id),
      alarmCount: pendingCount(b.id),
    }));
    return resolve({ items });
  },

  // GET /api/buildings/:id
  getBuildingOverview(id) {
    const b = buildings.find((x) => x.id === id);
    if (!b) return Promise.reject(new Error('Building not found'));
    const sensorIds = sensors.filter((sn) => {
      const ar = areas.find((a) => a.id === sn.areaId);
      const fl = ar && floors.find((f) => f.id === ar.floorId);
      return fl && fl.buildingId === id;
    });
    const latest = sensorIds
      .map((sn) => new Date(sn.recordedAt).getTime())
      .reduce((mx, t) => Math.max(mx, t), 0);
    return resolve({
      id: b.id,
      name: b.name,
      status: buildingStatus(b.id),
      sensorCount: sensorIds.length,
      updatedAt: latest ? new Date(latest).toISOString() : new Date().toISOString(),
    });
  },

  // GET /api/buildings/:id/floors — floors with nested areas + sensors
  getBuildingFloors(buildingId) {
    const fls = floors
      .filter((f) => f.buildingId === buildingId)
      .sort((a, b) => a.levelOrder - b.levelOrder)
      .map((f) => {
        const fAreas = areas
          .filter((a) => a.floorId === f.id)
          .map((a) => {
            const aSensors = sensors
              .filter((sn) => sn.areaId === a.id)
              .map((sn) => ({ ...sn }));
            const areaStatus = worst(aSensors.map((sn) => sn.status));
            return { id: a.id, name: a.name, status: areaStatus, sensors: aSensors };
          });
        const floorStatus = worst(fAreas.map((a) => a.status));
        return {
          id: f.id,
          name: f.name,
          levelOrder: f.levelOrder,
          status: floorStatus,
          areas: fAreas,
        };
      });
    return resolve({ items: fls });
  },

  // GET /api/alarms?status=pending
  getPendingAlarms() {
    const rank = { high: 0, medium: 1, low: 2 };
    const items = alarms
      .filter((a) => a.status === 'pending')
      .sort((a, b) => rank[a.severity] - rank[b.severity] || (a.triggeredAt < b.triggeredAt ? 1 : -1));
    return resolve({ items, pendingTotal: items.length });
  },

  // GET /api/alarms/:id
  getAlarmDetail(id) {
    const a = alarms.find((x) => x.id === id);
    if (!a) return Promise.reject(new Error('Alarm not found'));
    return resolve(a);
  },

  // POST /api/alarms/:id/handle
  handleAlarm(id, payload) {
    const a = alarms.find((x) => x.id === id);
    if (!a) return Promise.reject(new Error('Alarm not found'));
    const user = (app && app.globalData && app.globalData.user) || { name: 'Operator' };
    a.status = 'handled';
    a.handleResult = payload.handleResult;
    a.handleNote = payload.handleNote;
    a.handlerName = user.name;
    a.handledAt = new Date().toISOString();
    return resolve({ id: a.id, status: a.status });
  },

  // GET /api/authorizations
  getAuthorizations() {
    return resolve({ items: authorizations });
  },

  // GET /api/buildings/all — options for the authorization form
  getBuildingOptions() {
    return resolve({ items: buildings.map((b) => ({ id: b.id, name: b.name, location: b.location })) });
  },

  // POST /api/authorizations
  createAuthorization(payload) {
    const b = buildings.find((x) => x.id === payload.buildingId);
    if (!b) return Promise.reject(new Error('Building not found'));
    authSeq += 1;
    const item = {
      id: 'auth' + authSeq,
      buildingId: b.id,
      buildingName: b.name,
      managerName: payload.managerName,
      pushEnabled: true,
      authorizedAt: new Date().toISOString(),
    };
    authorizations.unshift(item);
    return resolve(item);
  },

  // DELETE /api/authorizations/:id
  deleteAuthorization(id) {
    const idx = authorizations.findIndex((x) => x.id === id);
    if (idx >= 0) authorizations.splice(idx, 1);
    return resolve({ success: true });
  },

  // PATCH /api/authorizations/:id/push
  updatePush(id, pushEnabled) {
    const a = authorizations.find((x) => x.id === id);
    if (a) a.pushEnabled = pushEnabled;
    return resolve({ id, pushEnabled });
  },
};

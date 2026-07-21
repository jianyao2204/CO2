/**
 * In-memory mock backend with a CORRECT alarm/status model.
 *
 * Key design (see util/thresholds.js):
 *  - Sensor readings store only raw numbers. Status (green/amber/red) is
 *    DERIVED from thresholds, never stored — so it always matches the data.
 *  - area/floor/building color = worst sensor beneath it (roll-up).
 *  - Alarm events come from the SAME threshold breaches, so a building's
 *    color and its active-alarm count can never contradict each other.
 *  - Alarms have a lifecycle: active -> handled (operator) or recovered
 *    (reading returned to normal). Both resolved states are kept in history.
 *
 * Every accessor returns a Promise so pages `await` it exactly like the real
 * HTTP client; flip config.useMock to false to hit the server instead.
 */

const app = getApp();
const T = require('./thresholds.js');

/* ----------------------------- seed data ----------------------------- */

const buildings = [
  { id: 'b1', name: 'Tower A · HQ', location: 'Chaoyang, Beijing' },
  { id: 'b2', name: 'R&D Center', location: 'Haidian, Beijing' },
  { id: 'b3', name: 'Riverside Office', location: 'Yizhuang, Beijing' },
];

const floors = [
  { id: 'f1', buildingId: 'b1', name: 'F1', levelOrder: 1 },
  { id: 'f2', buildingId: 'b1', name: 'F2', levelOrder: 2 },
  { id: 'f3', buildingId: 'b1', name: 'F3', levelOrder: 3 },
  { id: 'f4', buildingId: 'b2', name: 'F1', levelOrder: 1 },
  { id: 'f5', buildingId: 'b2', name: 'F2', levelOrder: 2 },
  { id: 'f6', buildingId: 'b3', name: 'F1', levelOrder: 1 },
];

// Only three zone types across the portfolio.
const areas = [
  { id: 'a1', floorId: 'f1', name: 'Office Zone' },
  { id: 'a2', floorId: 'f1', name: 'Meeting Rooms' },
  { id: 'a3', floorId: 'f1', name: 'Pantry' },
  { id: 'a4', floorId: 'f2', name: 'Office Zone' },
  { id: 'a5', floorId: 'f2', name: 'Meeting Rooms' },
  { id: 'a6', floorId: 'f2', name: 'Pantry' },
  { id: 'a7', floorId: 'f3', name: 'Office Zone' },
  { id: 'a8', floorId: 'f3', name: 'Pantry' },
  { id: 'a9', floorId: 'f4', name: 'Office Zone' },
  { id: 'a10', floorId: 'f4', name: 'Meeting Rooms' },
  { id: 'a11', floorId: 'f4', name: 'Pantry' },
  { id: 'a12', floorId: 'f5', name: 'Office Zone' },
  { id: 'a13', floorId: 'f5', name: 'Pantry' },
  { id: 'a14', floorId: 'f6', name: 'Office Zone' },
  { id: 'a15', floorId: 'f6', name: 'Pantry' },
];

// Raw sensor readings — NO status field. Status is computed from thresholds.
// r(id, areaId, name, temperature, humidity, co2, pm25, tvoc, minsOld)
const sensors = [
  // b1 / F1
  r('s1', 'a1', 'F1-Office-01', 22.6, 45, 640, 12, 0.26, 7),
  r('s2', 'a1', 'F1-Office-02', 23.1, 44, 720, 15, 0.30, 9),
  r('s3', 'a2', 'F1-Meet-01', 24.8, 43, 1180, 30, 0.52, 6), // co2 warning
  r('s4', 'a3', 'F1-Pantry-01', 23.4, 48, 700, 14, 0.28, 12),
  // b1 / F2
  r('s5', 'a4', 'F2-Office-01', 24.5, 48, 1860, 30, 0.50, 5), // co2 alarm
  r('s6', 'a4', 'F2-Office-02', 23.8, 46, 780, 16, 0.31, 11),
  r('s7', 'a5', 'F2-Meet-01', 23.9, 45, 820, 18, 0.33, 8),
  r('s8', 'a6', 'F2-Pantry-01', 23.2, 47, 690, 13, 0.27, 14),
  // b1 / F3
  r('s9', 'a7', 'F3-Office-01', 22.9, 44, 610, 11, 0.24, 10),
  r('s10', 'a8', 'F3-Pantry-01', 23.0, 46, 660, 12, 0.25, 16),
  // b2 / F1
  r('s11', 'a9', 'R1-Office-01', 23.5, 43, 760, 17, 0.32, 9),
  r('s12', 'a9', 'R1-Office-02', 28.3, 46, 900, 22, 0.44, 7), // temp warning
  r('s13', 'a10', 'R1-Meet-01', 24.1, 42, 830, 19, 0.34, 13),
  r('s14', 'a11', 'R1-Pantry-01', 23.3, 48, 710, 14, 0.28, 15),
  // b2 / F2
  r('s15', 'a12', 'R2-Office-01', 22.7, 44, 650, 12, 0.25, 12),
  r('s16', 'a13', 'R2-Pantry-01', 23.1, 47, 680, 13, 0.26, 18),
  // b3 / F1
  r('s17', 'a14', 'W1-Office-01', 22.8, 45, 620, 11, 0.23, 11),
  r('s18', 'a15', 'W1-Pantry-01', 23.0, 46, 640, 12, 0.24, 17),
];

function r(id, areaId, name, temperature, humidity, co2, pm25, tvoc, minsOld) {
  return {
    id,
    areaId,
    name,
    temperature,
    humidity,
    co2,
    pm25,
    tvoc,
    recordedAt: minutesAgo(minsOld),
  };
}

let alarmSeq = 100;

// Resolved alarm HISTORY (auto-recovered + operator-handled). `value` is the
// peak reading at trigger time; these sensors read normal now, which is why
// they are resolved. Kept so operators can audit past incidents.
const historyAlarms = [
  mkAlarm('alh1', 'b1', 'a5', 's7', 'co2', 1650, minutesAgo(360), {
    status: 'recovered',
    resolvedAt: minutesAgo(300),
    resolvedReason: 'Reading returned to normal (CO₂ below 1000 ppm)',
  }),
  mkAlarm('alh2', 'b1', 'a1', 's1', 'co2', 1550, minutesAgo(60 * 26), {
    status: 'handled',
    handledAt: minutesAgo(60 * 25),
    handlerName: 'Field Operator',
    handleResult: 'adjusted',
    handleNote: 'Boosted fresh-air supply on the AHU; CO₂ back under 900 ppm within 25 min.',
  }),
  mkAlarm('alh3', 'b2', 'a10', 's13', 'pm25', 88, minutesAgo(60 * 48), {
    status: 'recovered',
    resolvedAt: minutesAgo(60 * 47),
    resolvedReason: 'Reading returned to normal (PM2.5 below 35 μg/m³)',
  }),
  mkAlarm('alh4', 'b3', 'a14', 's17', 'co2', 1240, minutesAgo(60 * 72), {
    status: 'handled',
    handledAt: minutesAgo(60 * 71),
    handlerName: 'Li Na',
    handleResult: 'fixed',
    handleNote: 'Propped pantry door and ran exhaust fan; levels normalised.',
  }),
];

// building authorizations (admin page)
let authSeq = 3;
const authorizations = [
  { id: 'auth1', buildingId: 'b1', buildingName: 'Tower A · HQ', managerName: 'Field Operator', pushEnabled: true, authorizedAt: minutesAgo(60 * 24 * 5) },
  { id: 'auth2', buildingId: 'b2', buildingName: 'R&D Center', managerName: 'Zhang Wei', pushEnabled: true, authorizedAt: minutesAgo(60 * 24 * 2) },
  { id: 'auth3', buildingId: 'b3', buildingName: 'Riverside Office', managerName: 'Li Na', pushEnabled: false, authorizedAt: minutesAgo(60 * 30) },
];

/* --------------------------- lookups & helpers --------------------------- */

function minutesAgo(m) {
  return new Date(Date.now() - m * 60 * 1000).toISOString();
}
function sensorById(id) {
  return sensors.find((s) => s.id === id);
}
function areaById(id) {
  return areas.find((a) => a.id === id);
}
function floorOfArea(areaId) {
  const a = areaById(areaId);
  return a && floors.find((f) => f.id === a.floorId);
}
function buildingOfSensor(sensorId) {
  const s = sensorById(sensorId);
  if (!s) return null;
  const fl = floorOfArea(s.areaId);
  return fl && buildings.find((b) => b.id === fl.buildingId);
}
function buildingName(id) {
  const b = buildings.find((x) => x.id === id);
  return b ? b.name : '';
}

// Build a fully-named alarm record from ids + metric + value.
function mkAlarm(id, buildingId, areaId, sensorId, metric, value, triggeredAt, extra) {
  const status = T.metricStatus(metric, value);
  const s = sensors.find((x) => x.id === sensorId);
  const a = areas.find((x) => x.id === areaId);
  return Object.assign(
    {
      id,
      buildingId,
      buildingName: buildingName(buildingId),
      areaId,
      areaName: a ? a.name : '',
      sensorId,
      sensorName: s ? s.name : sensorId,
      metric,
      value,
      unit: T.unitFor(metric),
      severity: T.severityFor(status),
      status: 'active',
      triggeredAt,
    },
    extra || {},
  );
}

// Active alarms are DERIVED once from current breaches, then live in this
// array so they can transition to handled. Regenerated only at module load.
const activeAlarms = [];
for (const s of sensors) {
  const status = T.sensorStatus(s);
  if (status === 'normal') continue;
  const metric = T.headlineMetric(s);
  const fl = floorOfArea(s.areaId);
  alarmSeq += 1;
  activeAlarms.push(
    mkAlarm('al' + alarmSeq, fl.buildingId, s.areaId, s.id, metric, s[metric], s.recordedAt, {
      status: 'active',
    }),
  );
}

function allAlarms() {
  return activeAlarms.concat(historyAlarms);
}

const STATUS_RANK = { normal: 0, warning: 1, alarm: 2 };
function worst(list) {
  let w = 'normal';
  for (const st of list) if (STATUS_RANK[st] > STATUS_RANK[w]) w = st;
  return w;
}

function sensorsOfBuilding(buildingId) {
  return sensors.filter((s) => {
    const fl = floorOfArea(s.areaId);
    return fl && fl.buildingId === buildingId;
  });
}
function buildingStatus(buildingId) {
  return worst(sensorsOfBuilding(buildingId).map((s) => T.sensorStatus(s)));
}
function activeCount(buildingId) {
  return activeAlarms.filter((a) => a.buildingId === buildingId && a.status === 'active').length;
}

function resolve(data) {
  return new Promise((res) => setTimeout(() => res(JSON.parse(JSON.stringify(data))), 120));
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
      alarmCount: activeCount(b.id),
    }));
    return resolve({ items });
  },

  // GET /api/buildings/:id
  getBuildingOverview(id) {
    const b = buildings.find((x) => x.id === id);
    if (!b) return Promise.reject(new Error('Building not found'));
    const list = sensorsOfBuilding(id);
    const latest = list.map((s) => new Date(s.recordedAt).getTime()).reduce((mx, t) => Math.max(mx, t), 0);
    return resolve({
      id: b.id,
      name: b.name,
      status: buildingStatus(b.id),
      sensorCount: list.length,
      activeAlarms: activeCount(b.id),
      updatedAt: latest ? new Date(latest).toISOString() : new Date().toISOString(),
    });
  },

  // GET /api/buildings/:id/floors — floors -> areas -> sensors, status derived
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
              .map((sn) => ({ ...sn, status: T.sensorStatus(sn) }));
            return { id: a.id, name: a.name, status: worst(aSensors.map((s) => s.status)), sensors: aSensors };
          });
        return {
          id: f.id,
          name: f.name,
          levelOrder: f.levelOrder,
          status: worst(fAreas.map((a) => a.status)),
          areas: fAreas,
        };
      });
    return resolve({ items: fls });
  },

  // GET /api/alarms?status=active
  getActiveAlarms() {
    const rank = { high: 0, medium: 1, low: 2 };
    const items = activeAlarms
      .filter((a) => a.status === 'active')
      .sort((a, b) => rank[a.severity] - rank[b.severity] || (a.triggeredAt < b.triggeredAt ? 1 : -1));
    return resolve({ items, activeTotal: items.length });
  },

  // GET /api/alarms/history?buildingId=…
  getAlarmHistory(buildingId) {
    const items = allAlarms()
      .filter((a) => a.status === 'handled' || a.status === 'recovered')
      .filter((a) => !buildingId || a.buildingId === buildingId)
      .map((a) => ({ ...a, resolvedAt: a.handledAt || a.resolvedAt }))
      .sort((a, b) => (a.resolvedAt < b.resolvedAt ? 1 : -1));
    return resolve({ items, historyTotal: items.length });
  },

  // GET /api/alarms/:id
  getAlarmDetail(id) {
    const a = allAlarms().find((x) => x.id === id);
    if (!a) return Promise.reject(new Error('Alarm not found'));
    return resolve(a);
  },

  // POST /api/alarms/:id/handle — operator resolves an active alarm.
  // The corrective action is simulated as effective: the breaching metric is
  // reset to a normal value so the sensor/building color recovers in step.
  handleAlarm(id, payload) {
    const a = activeAlarms.find((x) => x.id === id);
    if (!a) return Promise.reject(new Error('Alarm not found or already resolved'));
    const user = (app && app.globalData && app.globalData.user) || { name: 'Operator' };
    a.status = 'handled';
    a.handleResult = payload.handleResult;
    a.handleNote = payload.handleNote;
    a.handlerName = user.name;
    a.handledAt = new Date().toISOString();

    const sensor = sensorById(a.sensorId);
    if (sensor && T.NORMAL_VALUE[a.metric] != null) {
      sensor[a.metric] = T.NORMAL_VALUE[a.metric];
      sensor.recordedAt = new Date().toISOString();
    }
    // Move to history.
    const idx = activeAlarms.indexOf(a);
    if (idx >= 0) activeAlarms.splice(idx, 1);
    historyAlarms.unshift(a);
    return resolve({ id: a.id, status: a.status });
  },

  // GET /api/authorizations
  getAuthorizations() {
    return resolve({ items: authorizations });
  },
  // GET /api/buildings/all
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

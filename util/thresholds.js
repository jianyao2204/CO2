/**
 * Threshold engine — the SINGLE source of truth for "how bad is a reading".
 *
 * Every red/amber/green in the app and every alarm event derives from THIS
 * table, so a building's color and its alarm list can never contradict:
 *   - a metric value is graded normal / warning / alarm against these bands
 *   - a sensor's status = the worst metric it is currently reporting
 *   - area/floor/building status = the worst sensor beneath them (roll-up)
 *   - crossing into warning/alarm is exactly what opens an alarm event,
 *     and an alarm's severity mirrors the band (warning->medium, alarm->high)
 *
 * Edit the numbers here (defaults follow common indoor-air-quality guidance)
 * to retune the whole system in one place.
 */

// One-sided metrics: higher is worse.  value <= normalMax -> normal,
// value <= warningMax -> warning, else alarm.
// Two-sided metrics (comfort bands): inside `normal` -> normal, inside
// `warning` (but outside normal) -> warning, outside `warning` -> alarm.
const THRESHOLDS = {
  co2: { unit: 'ppm', kind: 'high', normalMax: 1000, warningMax: 1500 },
  pm25: { unit: 'μg/m³', kind: 'high', normalMax: 35, warningMax: 75 },
  tvoc: { unit: 'mg/m³', kind: 'high', normalMax: 0.6, warningMax: 1.0 },
  temperature: { unit: '℃', kind: 'band', normal: [18, 26], warning: [16, 29] },
  humidity: { unit: '%', kind: 'band', normal: [40, 60], warning: [30, 70] },
};

// Order used to pick the "headline" breaching metric for an alarm.
const METRIC_PRIORITY = ['co2', 'pm25', 'tvoc', 'temperature', 'humidity'];

const RANK = { normal: 0, warning: 1, alarm: 2 };

function unitFor(metric) {
  return THRESHOLDS[metric] ? THRESHOLDS[metric].unit : '';
}

// Grade one metric value -> 'normal' | 'warning' | 'alarm'
function metricStatus(metric, value) {
  const t = THRESHOLDS[metric];
  if (!t || value == null) return 'normal';
  if (t.kind === 'high') {
    if (value <= t.normalMax) return 'normal';
    if (value <= t.warningMax) return 'warning';
    return 'alarm';
  }
  // band
  if (value >= t.normal[0] && value <= t.normal[1]) return 'normal';
  if (value >= t.warning[0] && value <= t.warning[1]) return 'warning';
  return 'alarm';
}

function worse(a, b) {
  return RANK[a] >= RANK[b] ? a : b;
}

// Worst status across all metrics on a reading.
function sensorStatus(reading) {
  let s = 'normal';
  for (const m of METRIC_PRIORITY) {
    s = worse(s, metricStatus(m, reading[m]));
  }
  return s;
}

// The single metric responsible for a sensor's status (for the alarm event).
function headlineMetric(reading) {
  let best = null;
  let bestRank = 0;
  for (const m of METRIC_PRIORITY) {
    const st = metricStatus(m, reading[m]);
    if (RANK[st] > bestRank) {
      bestRank = RANK[st];
      best = m;
    }
  }
  return best; // null when everything is normal
}

// Status (color) -> alarm severity.  Keeps the two vocabularies linked.
function severityFor(status) {
  if (status === 'alarm') return 'high';
  if (status === 'warning') return 'medium';
  return 'low';
}

// A representative "back to normal" value per metric, used when a handled
// breach is simulated as resolved so the color recovers with the alarm.
const NORMAL_VALUE = {
  co2: 720,
  pm25: 18,
  tvoc: 0.3,
  temperature: 23,
  humidity: 48,
};

module.exports = {
  THRESHOLDS,
  METRIC_PRIORITY,
  RANK,
  unitFor,
  metricStatus,
  sensorStatus,
  headlineMetric,
  severityFor,
  NORMAL_VALUE,
};

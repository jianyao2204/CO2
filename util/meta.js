/**
 * Shared display metadata + formatters, ported from the web app's
 * status-meta / alarm-meta modules so every page renders labels
 * and colors consistently.
 */

// StatusLevel -> badge / dot class suffixes and label
const STATUS_META = {
  normal: { label: 'Normal', badge: 'badge-normal', dot: 'dot-normal', val: 'val-normal' },
  warning: { label: 'Warning', badge: 'badge-warning', dot: 'dot-warning', val: 'val-warning' },
  alarm: { label: 'Alarm', badge: 'badge-alarm', dot: 'dot-alarm', val: 'val-alarm' },
};

// AlarmSeverity -> badge class + left color bar
const SEVERITY_META = {
  high: { label: 'High', badge: 'badge-alarm', bar: '#e84930' },
  medium: { label: 'Medium', badge: 'badge-warning', bar: '#f2a417' },
  low: { label: 'Low', badge: 'badge-muted', bar: '#b8c4c1' },
};

// AlarmStatus -> badge class + label
const ALARM_STATUS_META = {
  active: { label: 'Active', badge: 'badge-alarm' },
  pending: { label: 'Active', badge: 'badge-alarm' }, // legacy alias
  handled: { label: 'Handled', badge: 'badge-normal' },
  recovered: { label: 'Recovered', badge: 'badge-info' },
};

const METRIC_LABEL = {
  temperature: 'Temperature',
  humidity: 'Humidity',
  co2: 'CO₂',
  pm25: 'PM2.5',
  tvoc: 'TVOC',
};

function pad2(n) {
  return n < 10 ? '0' + n : '' + n;
}

// MM-DD HH:mm  (mirrors the web app's toLocaleString formatting)
function formatTime(iso) {
  if (!iso) return '--';
  const d = new Date(iso);
  if (isNaN(d.getTime()) || d.getTime() === 0) return '--';
  return (
    pad2(d.getMonth() + 1) +
    '-' +
    pad2(d.getDate()) +
    ' ' +
    pad2(d.getHours()) +
    ':' +
    pad2(d.getMinutes())
  );
}

module.exports = {
  STATUS_META,
  SEVERITY_META,
  ALARM_STATUS_META,
  METRIC_LABEL,
  formatTime,
};

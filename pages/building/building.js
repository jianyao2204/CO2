const api = require('../../util/api.js');
const { STATUS_META, formatTime } = require('../../util/meta.js');
const T = require('../../util/thresholds.js');

// Color class for a single metric value, graded against its own threshold.
function valClassFor(metric, value) {
  const st = T.metricStatus(metric, value);
  return (STATUS_META[st] || STATUS_META.normal).val;
}

function decorateSensor(sn) {
  const meta = STATUS_META[sn.status] || STATUS_META.normal;
  return {
    id: sn.id,
    name: sn.name,
    status: sn.status,
    abnormal: sn.status !== 'normal',
    alertIcon: sn.status === 'alarm' ? '/image/alert-red.svg' : '/image/alert-amber.svg',
    statusLabel: meta.label,
    statusBadge: meta.badge,
    tempClass: valClassFor('temperature', sn.temperature),
    humClass: valClassFor('humidity', sn.humidity),
    co2Class: valClassFor('co2', sn.co2),
    pm25Class: valClassFor('pm25', sn.pm25),
    tvocClass: valClassFor('tvoc', sn.tvoc),
    temperature: sn.temperature,
    humidity: sn.humidity,
    co2: sn.co2,
    pm25: sn.pm25,
    tvoc: sn.tvoc,
    recordedText: formatTime(sn.recordedAt),
    open: false, // "more metrics" expanded
  };
}

Page({
  data: {
    id: '',
    loading: true,
    error: '',
    refreshing: false,
    overview: null,
    statusLabel: '',
    statusBadge: '',
    updatedText: '--',
    abnormalPoints: [],
    floors: [],
  },

  onLoad(query) {
    this.setData({ id: query.id || '' });
    this.load(true);
  },

  load(initial) {
    if (initial) this.setData({ loading: true });
    this.setData({ error: '' });
    return Promise.all([
      api.getBuildingOverview(this.data.id),
      api.getBuildingFloors(this.data.id),
    ])
      .then(([overview, floorsRes]) => {
        const oMeta = STATUS_META[overview.status] || STATUS_META.normal;

        const floors = (floorsRes.items || []).map((f) => {
          const fMeta = STATUS_META[f.status] || STATUS_META.normal;
          const areas = (f.areas || []).map((a) => {
            const aMeta = STATUS_META[a.status] || STATUS_META.normal;
            return {
              id: a.id,
              name: a.name,
              dotClass: aMeta.dot,
              open: false,
              sensors: (a.sensors || []).map(decorateSensor),
            };
          });
          return {
            id: f.id,
            name: f.name,
            statusLabel: fMeta.label,
            statusBadge: fMeta.badge,
            dotClass: fMeta.dot,
            open: false,
            areas,
          };
        });

        // Flatten abnormal (non-normal) areas for the banner.
        const abnormalPoints = [];
        (floorsRes.items || []).forEach((f) => {
          (f.areas || []).forEach((a) => {
            if (a.status !== 'normal') {
              const m = STATUS_META[a.status] || STATUS_META.normal;
              abnormalPoints.push({ floorName: f.name, areaName: a.name, dotClass: m.dot });
            }
          });
        });

        this.setData({
          loading: false,
          overview,
          statusLabel: oMeta.label,
          statusBadge: oMeta.badge,
          updatedText: formatTime(overview.updatedAt),
          abnormalPoints,
          floors,
        });
      })
      .catch(() => {
        this.setData({
          loading: false,
          error: 'Failed to load building details, please try again later',
        });
      });
  },

  onRefresh() {
    if (this.data.refreshing) return;
    this.setData({ refreshing: true });
    this.load(false).then(() => this.setData({ refreshing: false }));
  },

  toggleFloor(e) {
    const fi = e.currentTarget.dataset.fi;
    this.setData({ ['floors[' + fi + '].open']: !this.data.floors[fi].open });
  },

  toggleArea(e) {
    const { fi, ai } = e.currentTarget.dataset;
    const cur = this.data.floors[fi].areas[ai].open;
    this.setData({ ['floors[' + fi + '].areas[' + ai + '].open']: !cur });
  },

  toggleSensor(e) {
    const { fi, ai, si } = e.currentTarget.dataset;
    const cur = this.data.floors[fi].areas[ai].sensors[si].open;
    this.setData({ ['floors[' + fi + '].areas[' + ai + '].sensors[' + si + '].open']: !cur });
  },

  goBack() {
    tt.navigateBack();
  },
});

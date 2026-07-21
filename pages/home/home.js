const api = require('../../util/api.js');
const { STATUS_META, SEVERITY_META, METRIC_LABEL, formatTime } = require('../../util/meta.js');

Page({
  data: {
    tab: 'buildings', // 'buildings' | 'alarms'

    buildings: [],
    buildingsLoading: true,
    buildingsError: '',

    alarms: [],
    pendingTotal: 0,
    alarmsLoading: true,
    alarmsError: '',
  },

  onLoad() {
    this.loadBuildings();
    this.loadAlarms();
  },

  onShow() {
    // Refresh alarms when returning from a detail page (one may be handled).
    if (this._loaded) this.loadAlarms();
    this._loaded = true;
  },

  onPullDownRefresh() {
    Promise.all([this.loadBuildings(), this.loadAlarms()]).then(() => {
      tt.stopPullDownRefresh();
    });
  },

  switchTab(e) {
    this.setData({ tab: e.currentTarget.dataset.tab });
  },

  loadBuildings() {
    this.setData({ buildingsLoading: true, buildingsError: '' });
    return api
      .getBuildings()
      .then((res) => {
        const items = (res.items || []).map((b) => {
          const meta = STATUS_META[b.status] || STATUS_META.normal;
          return { ...b, statusLabel: meta.label, statusBadge: meta.badge };
        });
        this.setData({ buildings: items, buildingsLoading: false });
      })
      .catch(() => {
        this.setData({
          buildingsLoading: false,
          buildingsError: 'Failed to load buildings, please try again later',
        });
      });
  },

  loadAlarms() {
    this.setData({ alarmsLoading: true, alarmsError: '' });
    return api
      .getPendingAlarms()
      .then((res) => {
        const items = (res.items || []).map((a) => {
          const sev = SEVERITY_META[a.severity] || SEVERITY_META.low;
          return {
            ...a,
            sevLabel: sev.label,
            sevBadge: sev.badge,
            sevBar: sev.bar,
            metricLabel: METRIC_LABEL[a.metric] || a.metric,
            timeText: formatTime(a.triggeredAt),
          };
        });
        this.setData({
          alarms: items,
          pendingTotal: res.pendingTotal || 0,
          alarmsLoading: false,
        });
      })
      .catch(() => {
        this.setData({
          alarmsLoading: false,
          alarmsError: 'Failed to load alarms, please try again later',
        });
      });
  },

  openBuilding(e) {
    tt.navigateTo({ url: '/pages/building/building?id=' + e.currentTarget.dataset.id });
  },

  openAlarm(e) {
    tt.navigateTo({ url: '/pages/alarm/alarm?id=' + e.currentTarget.dataset.id });
  },

  openAdmin() {
    tt.navigateTo({ url: '/pages/authorization/authorization' });
  },
});

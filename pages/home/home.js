const api = require('../../util/api.js');
const {
  STATUS_META,
  SEVERITY_META,
  ALARM_STATUS_META,
  METRIC_LABEL,
  formatTime,
} = require('../../util/meta.js');

Page({
  data: {
    tab: 'buildings', // 'buildings' | 'alarms'
    alarmView: 'active', // 'active' | 'history'

    buildings: [],
    buildingsLoading: true,
    buildingsError: '',

    active: [],
    activeTotal: 0,
    activeLoading: true,
    activeError: '',

    history: [],
    historyLoading: false,
    historyError: '',
    historyLoaded: false,
  },

  onLoad() {
    this.loadBuildings();
    this.loadActive();
  },

  onShow() {
    // Returning from a detail page — an alarm may have been handled.
    if (this._loaded) {
      this.loadBuildings();
      this.loadActive();
      if (this.data.historyLoaded) this.loadHistory();
    }
    this._loaded = true;
  },

  onPullDownRefresh() {
    Promise.all([this.loadBuildings(), this.loadActive(), this.loadHistory()]).then(() => {
      tt.stopPullDownRefresh();
    });
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ tab });
    if (tab === 'alarms' && this.data.alarmView === 'history' && !this.data.historyLoaded) {
      this.loadHistory();
    }
  },

  switchAlarmView(e) {
    const alarmView = e.currentTarget.dataset.view;
    this.setData({ alarmView });
    if (alarmView === 'history' && !this.data.historyLoaded) this.loadHistory();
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
      .catch(() => this.setData({ buildingsLoading: false, buildingsError: 'Failed to load buildings, please try again later' }));
  },

  loadActive() {
    this.setData({ activeLoading: true, activeError: '' });
    return api
      .getActiveAlarms()
      .then((res) => {
        const items = (res.items || []).map((a) => this.decorateAlarm(a));
        this.setData({ active: items, activeTotal: res.activeTotal || 0, activeLoading: false });
      })
      .catch(() => this.setData({ activeLoading: false, activeError: 'Failed to load alarms, please try again later' }));
  },

  loadHistory() {
    this.setData({ historyLoading: true, historyError: '' });
    return api
      .getAlarmHistory()
      .then((res) => {
        const items = (res.items || []).map((a) => {
          const st = ALARM_STATUS_META[a.status] || ALARM_STATUS_META.handled;
          return {
            ...this.decorateAlarm(a),
            statusLabel: st.label,
            statusBadge: st.badge,
            resolvedText: formatTime(a.resolvedAt),
          };
        });
        this.setData({ history: items, historyLoading: false, historyLoaded: true });
      })
      .catch(() => this.setData({ historyLoading: false, historyError: 'Failed to load history' }));
  },

  decorateAlarm(a) {
    const sev = SEVERITY_META[a.severity] || SEVERITY_META.low;
    return {
      ...a,
      sevLabel: sev.label,
      sevBadge: sev.badge,
      sevBar: sev.bar,
      metricLabel: METRIC_LABEL[a.metric] || a.metric,
      timeText: formatTime(a.triggeredAt),
    };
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

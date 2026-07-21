const api = require('../../util/api.js');
const config = require('../../config.js');
const { SEVERITY_META, ALARM_STATUS_META, METRIC_LABEL, formatTime } = require('../../util/meta.js');

Page({
  data: {
    id: '',
    loading: true,
    error: '',

    detail: null,
    isActive: false,
    isHandled: false,
    isRecovered: false,

    // display helpers
    sevLabel: '',
    sevBadge: '',
    sevBar: '',
    statusLabel: '',
    statusBadge: '',
    metricLabel: '',
    triggeredText: '',
    handledText: '',
    handleResultLabel: '',
    resolvedText: '',
    resolvedReason: '',

    // handle form
    resultLabels: config.handleResults.map((r) => r.label),
    resultIndex: 0,
    handleNote: '',
    noteError: false,
    submitting: false,
  },

  onLoad(query) {
    this.setData({ id: query.id || '' });
    this.load();
  },

  load() {
    this.setData({ loading: true, error: '' });
    return api
      .getAlarmDetail(this.data.id)
      .then((d) => this.applyDetail(d))
      .catch(() => this.setData({ loading: false, error: 'Failed to load alarm details' }));
  },

  applyDetail(d) {
    const sev = SEVERITY_META[d.severity] || SEVERITY_META.low;
    const st = ALARM_STATUS_META[d.status] || ALARM_STATUS_META.active;
    const resultOpt = config.handleResults.find((r) => r.value === d.handleResult);
    const isActive = d.status === 'active' || d.status === 'pending';
    this.setData({
      loading: false,
      detail: d,
      isActive,
      isHandled: d.status === 'handled',
      isRecovered: d.status === 'recovered',
      sevLabel: sev.label,
      sevBadge: sev.badge,
      sevBar: sev.bar,
      statusLabel: st.label,
      statusBadge: st.badge,
      metricLabel: METRIC_LABEL[d.metric] || d.metric,
      triggeredText: formatTime(d.triggeredAt),
      handledText: formatTime(d.handledAt),
      handleResultLabel: resultOpt ? resultOpt.label : d.handleResult || '—',
      resolvedText: formatTime(d.resolvedAt),
      resolvedReason: d.resolvedReason || 'Reading returned to normal',
    });
  },

  onResultChange(e) {
    this.setData({ resultIndex: Number(e.detail.value) });
  },

  onNoteInput(e) {
    const v = e.detail.value;
    this.setData({ handleNote: v, noteError: v.trim() === '' ? this.data.noteError : false });
  },

  submit() {
    const note = this.data.handleNote.trim();
    if (note === '') {
      this.setData({ noteError: true });
      tt.showToast({ title: 'Please enter handling notes', icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    const result = config.handleResults[this.data.resultIndex].value;
    api
      .handleAlarm(this.data.id, { handleResult: result, handleNote: note })
      .then(() => {
        tt.showToast({ title: 'Alarm handled', icon: 'success' });
        return this.load();
      })
      .catch(() => {
        tt.showToast({ title: 'Failed to handle alarm', icon: 'none' });
      })
      .then(() => this.setData({ submitting: false }));
  },

  goBack() {
    tt.navigateBack();
  },
});

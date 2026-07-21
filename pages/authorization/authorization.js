const api = require('../../util/api.js');
const { formatTime } = require('../../util/meta.js');

Page({
  data: {
    loading: true,
    error: '',
    items: [],

    // add form
    buildingOptions: [],
    buildingNames: [],
    buildingIndex: 0,
    managerName: '',
    submitting: false,
    showForm: false,
  },

  onLoad() {
    this.loadOptions();
    this.load();
  },

  load() {
    this.setData({ loading: true, error: '' });
    return api
      .getAuthorizations()
      .then((res) => {
        const items = (res.items || []).map((a) => ({
          ...a,
          authorizedText: formatTime(a.authorizedAt),
        }));
        this.setData({ items, loading: false });
      })
      .catch(() => this.setData({ loading: false, error: 'Failed to load authorizations' }));
  },

  loadOptions() {
    api.getBuildingOptions().then((res) => {
      const opts = res.items || [];
      this.setData({ buildingOptions: opts, buildingNames: opts.map((o) => o.name) });
    });
  },

  toggleForm() {
    this.setData({ showForm: !this.data.showForm });
  },

  onBuildingChange(e) {
    this.setData({ buildingIndex: Number(e.detail.value) });
  },

  onManagerInput(e) {
    this.setData({ managerName: e.detail.value });
  },

  onPushChange(e) {
    const id = e.currentTarget.dataset.id;
    const pushEnabled = e.detail.value;
    // optimistic update
    const items = this.data.items.map((it) =>
      it.id === id ? { ...it, pushEnabled } : it,
    );
    this.setData({ items });
    api.updatePush(id, pushEnabled).catch(() => {
      tt.showToast({ title: 'Update failed', icon: 'none' });
      this.load();
    });
  },

  remove(e) {
    const id = e.currentTarget.dataset.id;
    tt.showModal({
      title: 'Remove authorization',
      content: 'This manager will stop receiving alarms for this building.',
      confirmText: 'Remove',
      confirmColor: '#e84930',
      success: (r) => {
        if (!r.confirm) return;
        api.deleteAuthorization(id).then(() => {
          tt.showToast({ title: 'Removed', icon: 'success' });
          this.load();
        });
      },
    });
  },

  submit() {
    const opt = this.data.buildingOptions[this.data.buildingIndex];
    const managerName = this.data.managerName.trim();
    if (!opt) {
      tt.showToast({ title: 'Select a building', icon: 'none' });
      return;
    }
    if (managerName === '') {
      tt.showToast({ title: 'Enter a manager name', icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    api
      .createAuthorization({ buildingId: opt.id, managerName })
      .then(() => {
        tt.showToast({ title: 'Authorization added', icon: 'success' });
        this.setData({ managerName: '', showForm: false });
        return this.load();
      })
      .catch(() => tt.showToast({ title: 'Failed to add', icon: 'none' }))
      .then(() => this.setData({ submitting: false }));
  },

  goBack() {
    tt.navigateBack();
  },
});

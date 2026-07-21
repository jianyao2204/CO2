/**
 * Data access layer. Delegates to the in-memory mock store by default, or to
 * the real backend over tt.request when config.useMock is false. Pages import
 * this module only and never care which one is active.
 */
const config = require('../config.js');
const store = require('./store.js');

function request(method, path, data) {
  return new Promise((resolve, reject) => {
    tt.request({
      url: config.baseUrl + path,
      method,
      data,
      header: { 'content-type': 'application/json' },
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          reject(new Error('HTTP ' + res.statusCode));
        }
      },
      fail(err) {
        reject(new Error((err && err.errMsg) || 'request failed'));
      },
    });
  });
}

module.exports = {
  getBuildings() {
    return config.useMock ? store.getBuildings() : request('GET', '/api/buildings');
  },
  getBuildingOverview(id) {
    return config.useMock
      ? store.getBuildingOverview(id)
      : request('GET', '/api/buildings/' + id);
  },
  getBuildingFloors(id) {
    return config.useMock
      ? store.getBuildingFloors(id)
      : request('GET', '/api/buildings/' + id + '/floors');
  },
  getActiveAlarms() {
    return config.useMock
      ? store.getActiveAlarms()
      : request('GET', '/api/alarms?status=active');
  },
  getAlarmHistory(buildingId) {
    const q = buildingId ? '?buildingId=' + buildingId : '';
    return config.useMock
      ? store.getAlarmHistory(buildingId)
      : request('GET', '/api/alarms/history' + q);
  },
  getAlarmDetail(id) {
    return config.useMock ? store.getAlarmDetail(id) : request('GET', '/api/alarms/' + id);
  },
  handleAlarm(id, payload) {
    return config.useMock
      ? store.handleAlarm(id, payload)
      : request('POST', '/api/alarms/' + id + '/handle', payload);
  },
  getAuthorizations() {
    return config.useMock
      ? store.getAuthorizations()
      : request('GET', '/api/authorizations');
  },
  getBuildingOptions() {
    return config.useMock
      ? store.getBuildingOptions()
      : request('GET', '/api/buildings/all');
  },
  createAuthorization(payload) {
    return config.useMock
      ? store.createAuthorization(payload)
      : request('POST', '/api/authorizations', payload);
  },
  deleteAuthorization(id) {
    return config.useMock
      ? store.deleteAuthorization(id)
      : request('DELETE', '/api/authorizations/' + id);
  },
  updatePush(id, pushEnabled) {
    return config.useMock
      ? store.updatePush(id, pushEnabled)
      : request('PATCH', '/api/authorizations/' + id + '/push', { pushEnabled });
  },
};

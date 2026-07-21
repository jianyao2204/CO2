/**
 * Global runtime config.
 *
 * The gadget ships with a self-contained mock dataset so it runs standalone
 * inside the Feishu / Lark devtool with no backend. Point it at the real
 * NestJS server (see /server in the source repo) by setting `useMock` to false
 * and filling in `baseUrl` — the request paths already match the server's
 * `/api/...` routes.
 */
module.exports = {
  // When true, all data comes from util/store.js (no network calls).
  useMock: true,

  // Base URL of the deployed backend, used only when useMock is false.
  // e.g. 'https://your-app.feishu-apaas.com'
  baseUrl: '',

  // Handling-result options shown on the alarm page.
  handleResults: [
    { value: 'fixed', label: 'Fixed' },
    { value: 'adjusted', label: 'Device adjusted' },
    { value: 'false_alarm', label: 'False alarm' },
    { value: 'escalated', label: 'Escalated' },
  ],
};

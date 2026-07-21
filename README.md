# CO₂ Monitor — Feishu / Lark Mini App

A Feishu (Lark) **gadget** (小程序) for field operators to monitor indoor air
quality across buildings and to triage & handle environmental alarms from their
phone. It is a mobile port of the existing full-stack web app (React + NestJS),
preserved under [`legacy-web/`](./legacy-web).

The gadget ships with a **self-contained mock dataset**, so you can open it in
the Feishu devtool and click through everything with no backend running.

## Open it in the devtool

1. Open **Feishu 开发者工具 / Lark DevTool**.
2. **Import project** → select this folder (the one containing `app.json`).
3. Leave the AppID empty (or paste your own) and compile. The simulator loads
   the home screen straight away.

The project layout matches the standard gadget structure:

```
app.js / app.json / app.ttss     App entry, routes, global theme
config.js                        Runtime config (mock toggle + backend URL)
project.config.json              DevTool project settings
util/
  store.js                       In-memory mock backend (buildings/alarms/…)
  api.js                         Data layer — mock OR tt.request to the server
  meta.js                        Shared labels, status colors, time formatting
pages/
  home/                          Buildings + Alarms (segmented tabs, home)
  building/                      Building → floor → area → sensor drill-down
  alarm/                         Alarm detail + handling form / record
  authorization/                 Admin: grant access & toggle alarm push
image/                           lucide-style SVG icon set (see image/README)
```

## Screens

- **Home** — a segmented control switches between the **Buildings** list
  (status badge + pending-alarm count per site) and the **Alarms** list
  (severity color bar, metric reading, trigger time).
- **Building detail** — overview header with an abnormal-points banner, then a
  collapsible **Floor → Area → Sensor** tree. Areas use a fixed zone taxonomy
  (**Office Zone**, **Meeting Rooms**, **Pantry**). Each sensor shows Temp /
  Humidity / CO₂ and expands to PM2.5 / TVOC.
- **Alarm detail** — full alarm context; pending alarms show a handling form
  (result picker + notes), handled alarms show the handling record.
- **Authorizations** — grant a manager access to a building and toggle whether
  they receive alarm pushes.

## Connecting the real backend

Everything runs against `util/store.js` by default. To use the live NestJS
server in [`legacy-web/server`](./legacy-web/server) instead, edit
[`config.js`](./config.js):

```js
module.exports = {
  useMock: false,
  baseUrl: 'https://your-deployed-server',
  // ...
};
```

The request paths in `util/api.js` already mirror the server's `/api/...`
routes (`/api/buildings`, `/api/buildings/:id/floors`, `/api/alarms`,
`/api/alarms/:id/handle`, `/api/authorizations`, …), and the shared response
types live in [`legacy-web/shared/api.interface.ts`](./legacy-web/shared/api.interface.ts).
Remember to add `baseUrl` to the gadget's request allow-list in the Feishu
developer console before shipping.

## Design system

Ported from the web app's design guide (`legacy-web/AGENTS.md`): teal primary,
amber warning, orange-red alarm on a cool grey-white base — soft blocks,
card-grouped, tabular-nums for readings, and status color as the primary signal.
Tokens live as CSS variables at the top of [`app.ttss`](./app.ttss).

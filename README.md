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
  (status badge + active-alarm count per site) and the **Alarms** list, which
  itself filters between **Active** (open breaches) and **History** (resolved —
  both operator-handled and auto-recovered).
- **Building detail** — overview header with an abnormal-points banner, then a
  collapsible **Floor → Area → Sensor** tree. Areas use a fixed zone taxonomy
  (**Office Zone**, **Meeting Rooms**, **Pantry**). Each sensor shows Temp /
  Humidity / CO₂ and expands to PM2.5 / TVOC.
- **Alarm detail** — full alarm context; **active** alarms show a handling form
  (result picker + notes), **handled** alarms show the operator's handling
  record, **recovered** alarms show an auto-recovery record (no operator action).
- **Authorizations** — grant a manager access to a building and toggle whether
  they receive alarm pushes.

## Alarm & status model

The original web app had **two disconnected notions of "bad"**: a stored
red/amber/green `status` field (never derived from any reading) and a separate
alarm table — so a building could glow red with no alarms, or sit green while
alarms piled up, and once handled an alarm vanished with no history. This gadget
replaces that with **one source of truth**.

**1. Thresholds decide the color.** [`util/thresholds.js`](./util/thresholds.js)
holds one editable band table per metric (indoor-air-quality defaults):

| Metric | 🟢 Normal | 🟡 Warning | 🔴 Alarm |
| --- | --- | --- | --- |
| CO₂ | ≤ 1000 ppm | 1000–1500 | > 1500 |
| PM2.5 | ≤ 35 µg/m³ | 35–75 | > 75 |
| TVOC | ≤ 0.6 mg/m³ | 0.6–1.0 | > 1.0 |
| Temperature | 18–26 °C | 16–29 (outside normal) | outside 16–29 |
| Humidity | 40–60 % | 30–70 (outside normal) | outside 30–70 |

A sensor's color = its worst metric; area/floor/building color = the worst
sensor beneath it (roll-up). Every reading is graded live, so color always
matches the data.

**2. The same breach opens the alarm.** Crossing into 🟡/🔴 is exactly what
creates an alarm event, and severity mirrors the band (warning → medium,
alarm → high). Because color and alarms come from one breach, a building's
color and its **active-alarm count can never contradict**.

**3. Alarms have a real lifecycle with history.**

```
            breach
              │
              ▼
          ┌────────┐   operator handles   ┌─────────┐
          │ ACTIVE │ ────────────────────▶│ HANDLED │─┐
          └────────┘                       └─────────┘ │
              │  reading returns to normal              ├──▶ History
              │                            ┌───────────┐│
              └───────────────────────────▶│ RECOVERED ││
                                           └───────────┘┘
```

Handled and recovered alarms are both retained and reachable from **Alarms →
History** and by deep link. Handling an alarm also normalizes the underlying
reading (the corrective action is treated as effective), so the building's
color recovers in the same step — no more red buildings with nothing open.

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

> **The current server does NOT implement the model above** — to match it, the
> NestJS side needs three changes: (1) derive `sensorReading.status` and
> `building.status` from the threshold table instead of reading stored columns;
> (2) create alarms from threshold breaches (not raw client-supplied severity),
> and auto-transition them to `recovered` when a reading normalizes; (3) add a
> history endpoint, e.g. `GET /api/alarms?status=active|resolved` or
> `/api/alarms/history`, since today's list is pending-only. `util/thresholds.js`
> is written to port directly to a shared server util.

## Design system

Ported from the web app's design guide (`legacy-web/AGENTS.md`): teal primary,
amber warning, orange-red alarm on a cool grey-white base — soft blocks,
card-grouped, tabular-nums for readings, and status color as the primary signal.
Tokens live as CSS variables at the top of [`app.ttss`](./app.ttss).

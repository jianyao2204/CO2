# image/

Icon assets for the gadget — a small [lucide](https://lucide.dev)-style SVG set
(the same icons the original web app used), colored to the app's theme:

| File | Used for |
| --- | --- |
| `building-active.svg` / `building-gray.svg` | Buildings tab (active / inactive) |
| `bell-active.svg` / `bell-gray.svg` | Alarms tab (active / inactive) |
| `bell-off.svg` | "No pending alarms" empty state |
| `building-empty.svg` | "No authorized buildings" empty state |
| `alert-red.svg` / `alert-amber.svg` / `alert-white.svg` | Alarm & warning markers |
| `location.svg` | Building card location line |
| `refresh.svg` | Building detail refresh |
| `check.svg` | Handling-record header |
| `back.svg` | Back buttons |

Expandable chevrons stay CSS-drawn (in `app.ttss`) so they animate on
open/close. Referenced from pages as `/image/<name>.svg`.

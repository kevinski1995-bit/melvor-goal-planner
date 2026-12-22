# Stand (22.12.2026, 14:40 CET)

Code: Branch `cloud-runs`, Planer in `js/` (JavaScript), Export der Spieldaten in `engine/`.
Pläne: `runs/plans/<ziel>.json` und lesbar `.txt`. Bewiesene Untergrenzen: `runs/bounds/<ziel>.json`.

| Ziel | Plan |
|---|---|
| Alle Skills 60 | 144 h |
| Alle Skills 70 | 344 h |
| Alle Skills 80 | 698 h |
| Alle Skills 90 | 1'381 h |
| Alle Skills 99 | 2'341 h |
| Alle Skills + Masteries 99 | 10'361 h |

## Betrieb

- Cloud: `./cloud_js.sh 20 2` (Pläne), `./bounds.sh` (Untergrenzen, überspringt Fertiges)
- PC: `node js\pc_loop.js 20 30`, Branch `pc-runs`
- Nach einer Änderung am Modell: `MODEL` in `js/core.js` erhöhen, `node js/convert_plans.js`
- Prüfungen: `js/engine_check.js`, `dungeon_check.js`, `kill_check.js`, `bound_check.js`, `plan_check.js`, `det_check.js`

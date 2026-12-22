# combatsim – the real Melvor combat engine, headless (Node.js)

Idea taken from the "[Myth] Combat Simulator" mod (mythridium/combat-simulator, GPL-3.0):
do not re-implement combat formulas, run the game's own code. No code was copied; this is an
independent implementation of the same principle:

1. `load.js` loads the game's built scripts (`assets/js/built/*.js`, order from index.html in
   `script_order.txt`) into one `vm` context, with browser/UI globals replaced by inert mocks.
   `cloudManager` is replaced by a fixed object (full game, no DLC).
2. `boot.js` registers `melvorDemo.json` + `melvorFull.json` and runs `postDataRegistration()`.
3. `setup.js` makes a blank standard character (tutorial done, default equipment sets, menus,
   notifications and telemetry mocked).
4. `lib.js` defines `__sim(cfg)`: sets levels (frozen during the run), shop purchases
   (e.g. auto eat), equips items, food, runes, spell, attack style, prayers, then runs
   `game.tick()` for `cfg.ticks` ticks (50 ms each) and reports per hour: kills, deaths, XP per
   skill, GP, slayer coins, food eaten, damage taken, healing, loot per item, player stats.
5. `run.js cfgs.json` runs a list of configs; `compare.py` compares with `../combat.py`.

Game files: set `MELVOR_GAME_DIR` to a folder with `js/*.js` (from
https://melvoridle.com/assets/js/built/) and `melvorDemo.json`, `melvorFull.json`.
Speed: about 0.2 s per simulated game hour.

## Findings (2026-12-21, 10 cases, melee/ranged/magic, levels 1-60, 5 game hours each)
- Accuracy, max hit, attack interval of combat.py match the engine exactly.
- Kill rate: hp/dps over-estimated kills/h by 7-24 % (overkill on the last hit ignored).
  Fixed with `combat.exp_attacks` (expected attacks until HP is gone): now within ±2 %.
  The lower bound keeps hp/dps (never slower, still valid).
- GP/h and bones/h match within ±2 %.
- Incoming damage: melee within ~12 %, ranged/magic off by up to 57 %. Food eaten differs
  from damage taken (regeneration, auto-eat threshold/efficiency, overheal), up to +40 %.
  => food per hour should come from the engine, not from the analytic model.

## Rate table (`table/combat_rates.jsonl`, built by `table.py`)
One JSON object per line: monster, style, levels (all combat skills equal, Hitpoints max(10, L)),
equipment (item IDs), spell, food (Shrimp), purchases (Auto Eat Tier I), hours simulated (5),
killsPerHour, xpPerHour per skill, damageInPerHour (before regeneration), foodHealPerHour
(HP actually restored by eating), regenPerHour, foodPerHour, deathsPerHour (combat continues
after a death in the simulation; in the game a death stops combat and loses an item, so rows
with deaths > 0 are not usable plans), gpPerHour, lootPerHour, player stats.
Grid: levels 1,5,10,...,40; monsters Plant, Chicken, Cow, Golbin, JuniorFarmer, Skeleton,
FrozenArcher, GooMonster; melee bronze/iron/steel (Stab sword, Slash/Block scimitar, full set
with shield), ranged normal/oak/willow shortbow with matching arrows and leather (Accurate,
Rapid, Longrange), magic Staff of Air + green/blue wizard set with the best strike/bolt spell.
Sets whose equip requirements are not met are skipped. Env: LEVELS, HOURS, NPROC.
Rare state errors in long runs are retried (up to 3 times).

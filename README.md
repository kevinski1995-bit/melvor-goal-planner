# Melvor Goal Planner (Engine)

Fastest path to any Melvor Idle goal (mean-value model), base game 1.3.1.

* `engine/bound3.py`: LP lower bound (operator counting) + branch-and-bound
* `engine/planner2.py`: executable plan (upper bound)
* `engine/search.py`: A* over real game states with the LP as heuristic (plan + proven lower bound)

## Run (Windows / Linux)

    pip install -r requirements.txt
    python engine/fetch_data.py
    python engine/t_search.py wc20 1800 28     # goal, seconds, worker processes

Goals in `engine/t_search.py`: wc20, wc40, fish60, thiev50, agi30, att30, gp1m, dragonaxe.

## Fast search (C core, all cores busy)

    pip install -r requirements.txt
    python engine/build_native.py              # compiles fast.c once, no other compiler needed
    python engine/t_psearch.py wc20 600 24     # goal, seconds, worker processes

* `engine/fast.c`, `engine/fast.py`: same LP as `bound3.solve`, assembled natively from cached column blocks
* `engine/psearch.py`: asynchronous parallel A*, same decisions and pruning as `search.py`
* `python engine/t_fast.py wc40 1 8`: checks the fast bound against `bound3.solve` on random states

Live view of elapsed time, longest remaining time and gap: `watch.cmd` (or `python engine/watch.py`).

`t_psearch.py` first plans with the actions the LP values, then tries to prove the result with every available
action (`plan`, `proof` or `both` as 6th argument). Only the lower bound of the proof phase is a proven bound.
`python engine/t_bound.py wc20 1 4` checks the bounds against plans that were really played.

**Full power is the default:** `suche.cmd wc40 3600` starts a search with one process per core at above normal
priority; keep the Windows power plan on "Höchstleistung" and run nothing else next to a run that is measured.

`reach.py` works out what a plan faster than the best one can reach at all (levels, GP, items, upgrades). The proof
phase bans only the rest, in the bound and in the decisions. Proofs cover the actions the search knows (mean model,
no farming, agility course, passive cooking, shop items or item conversions).

### Why the timed bound (`fast.solve_timed`) is a valid relaxation

The LP splits the remaining time (less than UB, the best known plan) into intervals. Take any real plan with
duration T < UB. It gives a feasible point of the LP with objective T, so the LP optimum is never above T:

1. **Interval closures.** What a plan owns or has unlocked at time t lies in the closure for time t (`reach.py`,
   induction over time). So every second played in interval k runs at a rate covered by a column of that
   interval. Identical columns are kept once, for the earliest interval; that only allows more.
2. **Late time.** At most max(0, T-th) seconds lie after th. With T >= b known, this convex function is replaced by
   its chord between b and UB, which is never below it. b is the optimum of the previous solve, itself a bound.
3. **Purchases cost money.** A column variant offers all boosts up to a price p. Second by second, the plan is put
   into the variant of the most expensive relevant boost it owns: the variant's rates are at least the real ones.
   It pays price / (UB - s) GP per second for that boost and its bought predecessors, where s is the start of the
   first interval the boost is reachable in. A boost is owned for at most UB - s seconds, so the sum over all
   seconds never exceeds what was really paid. Boosts already owned, or paid with items, cost nothing here.
4. **Nothing else is added.** The other rows are those of the LP before; what the game additionally demands (such as
   the order of XP inside the plan) is left out, which can only lower the optimum.

The same argument with `dt` seconds of an action fixed gives the bounds for children (`kid_bound`, LP duality).
`engine/t_bound.py` checks both on plans that were really played: no bound may exceed the time the plan took.

Two refinements of point 3: boosts paid with items (astrology) are charged the same way, for the actions of the goal
skills. And Multi_Tree is decided per bound: every plan either never buys it (no pair columns) or pays it in full, so
the smaller optimum of the two LPs is a bound; for the children the smaller reduced cost of both is used.

## Tolerance and stages

A search ends at 5 % (default, `--eps`, 0 = exact); with a smaller `--eps` it passes the stages 5 %, 2 % and 1 %. A stage is reached once
best plan <= proven bound * (1+stage); output, status file and watch.cmd show when. The bound of the start state covers
every action, also in the plan phase, so the first stages are usually proven while still planning.
"Proven" always means: over the decisions the search knows (combat as described below, no farming, no agility course yet).

A state is dropped if an evaluated one is no later and has at least as much of everything (XP, mastery, pool, items, GP,
purchases; boosts with a drawback must be equal). Check: `engine/t_dominance.py`.

## Farming and Township: background inflow

Herbs never run out (`unlimited_items` in `settings.json`, default `["herbs"]`, `[]` switches it off): they cost nothing and
there is no stock of them to sell. Every other ingredient has to be earned (user decision): potato seeds, bones, raw chicken
and the like come from Thieving or combat.

Neither is planned; their levels stay as in the save. What they deliver is a constant inflow, set in `settings.json`
next to this file (default: none):

    {"farming": false, "inflow_per_hour": {"gp": 0, "items": {"melvorD:Garum_Herb": 0}}}

It is credited for every second played, in the plans and in the bound.
`farming: true` brings back the old farming columns of the bound and the greedy planner; the search never had farming.

## Cases for one-off prices, mastery jumps

An LP pays any fraction of a one-off price. So the bound splits cases where that matters and takes the smallest value
of the open ones; every plan is in one of them:

- Multi_Tree is never bought, or paid in full (1M GP).
- `JUMP` in fast.py: from mastery 65 a fish area gives no junk (up to +38 % XP), from mastery 50 pickpocketing is 0.2 s
  faster. For each action of a goal skill, either it never gets there, or all missing mastery XP is collected on it
  before. Without the split: t s after the jump need t <= (UB-E)/missing * mastery XP collected before, E = earliest
  possible time of the jump (closure; missing XP at the best rate), because then the jump is at E or later.

A case only changes row limits, so all cases share one HiGHS model and start from the last basis. fish60, start state:
6.38 h -> 7.42 h. `MAXCASES` limits the cases per state (start state 127, others 15); fewer cases only weaken the bound.

## Steps without a decision

A step goes on while only the rates of the same action change (its own mastery level) or nothing at all (the 15 minute
chunk). Nothing else becomes possible or better there, so leaving at such a point gains nothing over leaving earlier or
later. This does not hold for how much is gathered: too many logs cannot be undone. So the chunk stays a real stop when
the action makes something a later step can use (`Planner.useful`: an input, the cost of a boost, money for materials).
With a potion or tablet the stop stays, because these can stop paying off at a mastery level.

The same goes for levels that unlock nothing but raise rates (thieving, combat), and it holds in every phase, so a proof
covers milestone plans. The `proof` phase also stops at mastery levels with a bonus of their own (`big_mastery`: no
scaling bonus, e.g. fishing 50/65, herblore potion tiers); the plan phase plays on through these too. fish60: 330 stops -> 25 decisions, thiev50: 222 -> 32.

## Reference plans: run this before every commit to the model, the bound or the search

    .venv\Scripts\python.exe engine\reference.py check

replays every plan in engine/reference and bounds the rest of it at up to 40 states. A bound above the time the plan
still takes is an error. `show <goal>` prints bound/rest along the plan (where the bound gives time away),
Without goals it also runs `t_end.py`, a whole search that has to go on after its first plan.
`add <goal>` stores the plan of the last run if it is better. Plans contain every sale and purchase.

## Closures interval by interval

The closure up to time t(k) starts from the closure up to t(k-1) and only plays the time since then on top of it. So a
rate that opens up in a late interval no longer counts for the whole time before. With this, 15 instead of 7 times
(`TIMES`) cost about the same as before. Bound / real rest along the fish60 plan: worst 0.95, before 0.92.

## Worn pieces, bought materials

Time in a column that wears a found or made piece needs the piece first: t <= (UB-E)/missing * pieces got, E = earliest
possible find, with the same case split as the mastery jumps.

Shop materials (`MATPRICE`: feathers, bowstring, leather, flour, summoning shards ...) are paid in the second they are used
up, once the own stock is gone. The price is fixed and a purchase takes no time, so buying earlier is never better. If
there is no money left, stock is sold for 15 minutes of material. Gloves with charges, skill capes and item upgrades are
not decisions of the search yet; the bound of the start state already allows capes and upgrades.

## Gloves with charges

Bought in whole packs (`combos.GLOVES`), one charge per action while worn; `st.items` holds the charges left. In the bound
the first second in them needs the whole price earned without them (same row and case split as the worn pieces).
Every charge counts at its price there, else gloves pay for each other. If the LP wears a pair for more than 5 % of the
time, `first_glove` bounds the earliest time its price can be earned without it (thiev50: 60 instead of 16 minutes).

Chests and sacks (`bound3.OPEN`) whose contents sell for at least as much as they do are opened as soon as they are found;
bird nests stay stock. The first piece of a rare find is never sold, in the bound neither. Play-outs save up for a whole
block of bought materials instead of spending every coin at once (craft20: 24 minutes instead of 77 hours).

## Column generation

Few of the up to 90,000 columns of an LP are ever used. `fast.ColGen` starts with a few, adds those with negative reduced
cost until none is left, and keeps them for the next similar LP and for the case split. Same optimum; time per state
(warm caches) fish60 7.8 -> 1.8 s, wc40 0.84 -> 0.51 s. If HiGHS has trouble with it, the whole LP is solved as before.

The order of choices charges a purchase with its price spread over the time left. Without it the thieving play-out swapped
two agility obstacles 111 times and never had the money for gloves: 10.17 h, now 7.27 h.

## What a proven gap refers to

- `root_h`: LP bound of the start state. Holds for every plan made of the actions the search knows, wherever it switches.
- `proven_h`: also counts the finished part of the search. That part only covers milestone plans: they switch
  at unlock levels, big mastery levels, pool steps, prices of useful purchases, finds, empty inputs, the goal, and every
  15 minutes where the gathered amount matters.

Neither covers what the model lacks: parts of combat (see below), running the agility course, passive cooking, item upgrades. A faster plan that uses one of these is possible.

## Combat (first version)

`engine/fights.py` offers every monster x attack style as an ordinary action of the search (formulas in `engine/combat.py`), so loot,
XP and equipment are planned with everything else. 'eat' fights without a break and uses food, 'rest' waits for the hitpoints.
Plans use real levels, owned equipment (a two-handed weapon takes the shield slot), food, ammunition and runes, and the kill time with
overkill. Kill rates agree with the real game engine (table on main, engine/combatsim) within 1 % in the median. A fight is
only allowed if a single hit cannot kill a player with full hitpoints; the plan assumes that the player eats in time (no auto eat).
The bound uses the best equipment and levels obtainable by then, so it is valid but still far below combat plans: these are not proven yet.
Play-outs pick equipment to work for by the fighting time it saves (`psearch.wish`).
Not modelled: prayer, combat potions, slayer tasks, dungeons, special attacks, combat bonuses of upgrades, player deaths.

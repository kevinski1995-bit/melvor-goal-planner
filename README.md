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
no combat, farming, agility course, passive cooking, shop items or item conversions).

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

One search passes the stages 5 %, 2 % and 1 % (default end, `--eps`, 0 = exact). A stage is reached once
best plan <= proven bound * (1+stage); output, status file and watch.cmd show when. The bound of the start state covers
every action, also in the plan phase, so the first stages are usually proven while still planning.
"Proven" always means: over the decisions the search knows (no combat, no farming, no agility course yet).

A state is dropped if an evaluated one is no later and has at least as much of everything (XP, mastery, pool, items, GP,
purchases; boosts with a drawback must be equal). Check: `engine/t_dominance.py`.

## Farming and Township: background inflow

Neither is planned; their levels stay as in the save. What they deliver is a constant inflow, set in `settings.json`
next to this file (default: none):

    {"farming": false, "inflow_per_hour": {"gp": 0, "items": {"melvorD:Garum_Herb": 0}}}

It is credited for every second played, in the plans and in the bound. Without an inflow, potions from farmed herbs are
only possible with herbs from drops, purchases or the bank. That is intended.
`farming: true` brings back the old farming columns of the bound and the greedy planner; the search never had farming.

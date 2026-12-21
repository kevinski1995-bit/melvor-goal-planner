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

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

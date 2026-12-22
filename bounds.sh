#!/bin/bash
# all lower bounds one after the other: early.js, window.py, bounds_all.py; goals that are done are skipped, so it can be started again at any time.   log /tmp/bounds*.log
cd "$(dirname "$0")"; exec 8>/tmp/bounds.lock; flock -n 8 || { echo "runs already"; exit 0; }
two() { for p in 0 1; do nice "$@" $p/2 >> /tmp/bounds$p.log 2>&1 8>&- & done; wait; }
two node js/early.js all 0.05
two python3 engine/window.py all 1.2 0
nice python3 engine/bounds_all.py plain 60 >> /tmp/bounds0.log 2>&1 8>&-

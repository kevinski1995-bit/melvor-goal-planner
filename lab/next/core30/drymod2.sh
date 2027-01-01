#!/bin/bash
# drymod2.sh <out folder (new)> <js> <template .py> <firsts.json>: the worker of the mod as the mod thread will build it: tree of its branch + this core. Nothing is committed
O=$1; J=/tmp/m17/$2; TP=/tmp/m17/$3; F=/tmp/m17/lab/$4; [ -e $O ] && { echo "$O exists"; exit 1; }; mkdir -p $O; B=origin/claude/project-thread-vate4l
git -C /home/user/gpn archive $B js mod | tar -x -C $O; cp $J/search.js $J/planner.js $J/core.js $J/own.js $J/convert.js $J/arms.js $O/js/; cp /tmp/m17/fd/firsts2.js $O/js/firsts.js; cp $F $O/js/firsts.json; cp $F $O/mod/firsts.json; cp $TP $O/js/lab/tools/worker_launch.py
git -C /home/user/gpn show 004d49242:mod/src/worker.js > $O/mod/src/worker.js; cd $O
for c in "js/lab/tools/worker_launch.py mod/src/worker.js" "mod/tools/fail_potion.py" "mod/tools/worker_show.py mod/src/worker.js" "mod/tools/worker_task.py mod/src/worker.js"; do python3 $c > /tmp/drymod.log 2>&1 && echo "ok $c" || { echo "FAILED $c"; tail -n 5 /tmp/drymod.log | cut -c1-300; }; done
node --check mod/src/worker.js && echo "worker.js parses, $(wc -c < mod/src/worker.js) bytes"; ls mod/src | wc -l

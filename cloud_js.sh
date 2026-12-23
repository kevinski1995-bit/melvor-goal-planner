#!/bin/bash
# keeps the block planner running in the cloud: all goals round after round (js/batch.js), check against the game engine, replay in Python and push every 15 min
# ./cloud_js.sh [seconds per goal]   log: /tmp/jsbatch.log, /tmp/jsloop.log   (starts nothing if it already runs)
cd "$(dirname "$0")"
exec 9>/tmp/cloud_js.lock; flock -n 9 || { echo "runs already"; exit 0; }
[ -f js/tables.json ] || (cd engine && python3 export_tables.py)
node js/batch.js "${1:-30}" "${2:-4}" >> /tmp/jsbatch.log 2>&1 9>&- &
B=$!; trap 'kill $B' EXIT
while kill -0 $B; do
  sleep 600 9>&-; node js/sync.js pc-runs 9>&-; node js/sync.js workers 9>&-; (nice timeout 500 node js/merge.js 200 all99m,all99m_over 9>&- & nice timeout 500 node js/merge.js 55 all99,all90,all80,all70,all60,all50,all40,all30,all20 9>&- & wait); nice timeout 400 node js/plan_check.js 9>&-; (cd engine && nice timeout 300 python3 replay.py 9>&-)
  git add -f runs/plans runs/bounds; git add -f runs/plans && git commit -qm "plans $(date -u +%H:%M)" -- runs/plans runs/bounds && for i in 1 2 3; do git push -q -u origin cloud-runs && break; sleep 5; done
done

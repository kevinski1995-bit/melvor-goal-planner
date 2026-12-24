#!/bin/bash
# keeps the block planner running in the cloud: all goals round after round (js/batch.js). Every few minutes what the other computers have found is joined (js/merge.js) and handed out again; every fourth time the plans are checked against the game engine and replayed in Python
# ./cloud_js.sh [seconds per goal] [processes]   log: /tmp/jsbatch.log, /tmp/jsloop.log   (starts nothing if it already runs)
cd "$(dirname "$0")"
exec 9>/tmp/cloud_js.lock; flock -n 9 || { echo "runs already"; exit 0; }
[ -f js/tables.json ] || (cd engine && python3 export_tables.py)
if [ "$2" = 0 ]; then sleep infinity 9>&- & else node js/batch.js "${1:-30}" "${2:-4}" >> /tmp/jsbatch.log 2>&1 9>&- & fi      # 0 processes: only joins and hands out
B=$!; trap 'kill $B' EXIT; N=0; CHECK=
while kill -0 $B; do
  sleep 100 9>&-; node js/sync.js workers 9>&-
  nice timeout 420 node js/merge.js 150 all99m_over,all99m 9>&-; nice timeout 420 node js/merge.js 60 all99,all90,all80,all70,all60,all50,all40,all30,all20 9>&-      # one after the other: each takes up to 3 GB
  nice timeout 420 node --max-old-space-size=2600 js/ahead.js 20 10 9>&-      # goals that another plan reaches earlier take the beginning of that plan
  git add -f runs/plans runs/bounds; git commit -qm "plans $(date -u +%H:%M)" -- runs/plans runs/bounds && for i in 1 2 3; do git push -q -u origin cloud-runs && break; sleep 5; done
  N=$((N + 1)); if [ $((N % 4)) = 0 ] && { [ -z "$CHECK" ] || ! kill -0 "$CHECK" 2> /dev/null; }; then (nice timeout 900 node js/plan_check.js; cd engine && nice timeout 600 python3 replay.py) 9>&- & CHECK=$!; fi
done

#!/bin/bash
# ship19.sh <folder of plans> <message>: (only plans that are shorter than those of the loop, or of a higher model) stops the loop (pid file /tmp/loop.pid), puts the plans in, ships the code and the plans in one commit, starts the loop again
L=$(cat /tmp/loop.pid); echo "loop $L"; K=$(ps -o pid= --ppid $L); kill $L; for k in $K; do kill $k 2>/dev/null; done; sleep 1; ps -o pid,args --ppid $L | tail -n +2 | cut -c1-100
cd /home/user/gpn; python3 /tmp/m17/putin.py $1 /home/user/gpn/runs/plans
bash /tmp/shiplist.sh > /dev/null; grep -v finale /tmp/shiplist > /tmp/sl2; mv /tmp/sl2 /tmp/shiplist; cmp -s /home/user/gpd/docs/neue-suche.md /home/user/gpn/docs/neue-suche.md || echo docs/neue-suche.md >> /tmp/shiplist; cat /tmp/shiplist | tr '\n' ' '; echo
bash /tmp/ship2.sh "$2" "runs/plans runs/bare cloud_js.sh docs/neue-suche.md"; git log -1 --format='%H %cd' ; git status -sb | head -n 1
cd /home/user/gpn; rm -f /tmp/cloud_js.lock; (setsid nohup nice -n 19 ./cloud_js.sh 20 0 >> /tmp/jsloop.log 2>&1 < /dev/null &); sleep 1; pgrep -f "cloud_js.sh 20 0" | head -n 1 > /tmp/loop.pid; echo "loop now $(cat /tmp/loop.pid)"; date -u

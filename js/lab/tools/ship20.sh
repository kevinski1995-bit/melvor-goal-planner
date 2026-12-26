#!/bin/bash
# ship20.sh <folder of plans> <message>: release commit. As ship18.sh (ALL plans of the folder go in), and docs/neue-suche.md goes with it
L=$(cat /tmp/loop.pid); echo "loop $L"; K=$(ps -o pid= --ppid $L); kill $L; for k in $K; do kill $k 2>/dev/null; done; sleep 1; ps -o pid,args --ppid $L | tail -n +2 | cut -c1-100
cd /home/user/gpn; n=0; for f in $1/*.json; do b=$(basename $f); cp $f runs/plans/$b.tmpk && mv runs/plans/$b.tmpk runs/plans/$b && n=$((n+1)); done; echo "$n plans put in"
bash /tmp/shiplist.sh > /dev/null; grep -v finale /tmp/shiplist > /tmp/sl2; mv /tmp/sl2 /tmp/shiplist; cmp -s /home/user/gpd/docs/neue-suche.md /home/user/gpn/docs/neue-suche.md || echo docs/neue-suche.md >> /tmp/shiplist; cat /tmp/shiplist | tr '\n' ' '; echo
bash /tmp/ship2.sh "$2" "runs/plans runs/bare cloud_js.sh docs/neue-suche.md"; git log -1 --format='%H %cd' ; git status -sb | head -n 1
cd /home/user/gpn; rm -f /tmp/cloud_js.lock; (setsid nohup nice -n 19 ./cloud_js.sh 20 0 >> /tmp/jsloop.log 2>&1 < /dev/null &); sleep 1; pgrep -o -f "[c]loud_js.sh 20 0" > /tmp/loop.pid; echo 8 > /proc/$(cat /tmp/loop.pid)/autogroup; echo "loop now $(cat /tmp/loop.pid)"; date -u

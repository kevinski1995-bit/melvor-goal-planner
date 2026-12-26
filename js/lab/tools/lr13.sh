#!/bin/bash
# lr13.sh <js dir> <tag> : all 13 b-states, 3 at a time
cd /tmp/m17; for h in 20 60 120 200 300 400 500 650 800 950 1100 1250 1400; do echo $h; done | xargs -P 3 -I{} sh -c "LIM=100 timeout 90 node --max-old-space-size=2400 loanrep.js $1 all99 v26_all99.json rb/b_{}.json > lra_$2_{}.txt 2>&1"; echo done > lra_$2.done

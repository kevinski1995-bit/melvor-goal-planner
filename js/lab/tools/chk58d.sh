#!/bin/bash
# waits for the played plans of chk58c.sh, then the long goals and the random games with the last build
cd /tmp/m17; D=/tmp/m17/dist_79; J=/tmp/m17/js54r; O=ev/c58; while ! grep -q "^play" ${O}_steps; do sleep 1; done; pkill -f chk58c.sh; sleep 0.3; pkill -f "/tmp/m17/dist_78/"; pkill -f "fin3.sh"; pkill -f "one3.sh"; sleep 1; rm -f ${O}_fin3* ${O}_roam* ev/N58*
for p in 0 1 2; do node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 roam_h.js $D/ $J/ $p/3 4 40 20 2 9$p > ${O}_roam$p.log 2>&1 & done; wait; echo "roam $(date -u +%T)" >> ${O}_steps
NODE_OPTIONS="-r /tmp/m17/cpuclock.js" bash ev/fin3.sh $D/ N58 3 > ${O}_fin3.log 2>&1; echo "fin3 $(date -u +%T)" >> ${O}_steps

#!/bin/bash
# all stored single-goal plans replayed with a core: rp619.sh <js> <plans> <out folder>
cd /tmp/m17; mkdir -p $3; for p in 0 1 2 3; do node --max-old-space-size=2600 replay34c.js /tmp/m17/$1/ $2 $p/4 > $3/rp_$p.txt 2>&1 < /dev/null & done; wait

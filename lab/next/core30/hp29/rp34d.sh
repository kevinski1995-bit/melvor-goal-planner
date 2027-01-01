#!/bin/bash
# rp34d.sh <js> <plans> <out folder>: replay34d.js in four parts
cd /tmp/m17; mkdir -p $3; for p in 0 1 2 3; do node --max-old-space-size=2600 replay34d.js /tmp/m17/$1/ $2 $p/4 > $3/rp_$p.part 2>&1 < /dev/null && mv $3/rp_$p.part $3/rp_$p.txt & done; wait

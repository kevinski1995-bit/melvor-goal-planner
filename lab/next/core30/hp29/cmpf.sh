#!/bin/bash
# cmpf.sh <folder a> <folder b> <glob>: PLAN times of the runs of fll.sh in two folders, side by side
cd /tmp/hp29; for f in $1/$3.txt*; do b=$(basename $f | sed 's/.part//'); o=$(ls $2/$b* 2>/dev/null | head -n 1); echo "$b $1: $(grep -a '^PLAN' $f /dev/null | sed 's/^[^:]*://' | awk '{printf "%s:%s ", $2,$5}') | $2: $(grep -a '^PLAN' ${o:-/dev/null} /dev/null 2>/dev/null | sed 's/^[^:]*://' | awk '{printf "%s:%s ", $2,$5}')"; done | cut -c1-${W:-330}

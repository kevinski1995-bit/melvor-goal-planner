#!/bin/bash
# g16s.sh <dist> <out prefix> <secs> <seeds..>: the running plan of the 16 goals (index 1) made over, one run per seed, four at a time
d=$1 o=$2 s=$3; shift 3; cd /tmp/m17; printf '%s\n' "$@" | xargs -P 4 -I{} bash -c "node -r ./cpuclock.js --max-old-space-size=3000 msgrun.js $d/ /tmp/hp18/g16/goals16.json 1 2 $s {} > $o.{}.txt 2>&1 < /dev/null"; echo done > $o.done

#!/bin/bash
# one99.sh <dist> <secs> <seed> <tag> [indices..]: every single skill to 99 on real29b_fk from scratch, four at once; /tmp/ord_<tag>_one99_<i>_<seed>.log/json
D=$1 S=$2 E=$3 T=$4; shift 4; L="$@"; [ -n "$L" ] || L=$(seq 0 21); cd /tmp/m17
echo $L | tr ' ' '\n' | xargs -P 4 -I{} bash -c 'f=/tmp/ord_'$T'_one99_{}_'$E'; [ -s $f.ok ] || { SAVE=$f.json timeout 900 node -r ./cpuclock.js --max-old-space-size=2400 firstly.js '$D'/ ev/one99.json {} - '$S' '$E' > $f.log 2>&1 < /dev/null; touch $f.ok; echo ok > $f.ok; }'

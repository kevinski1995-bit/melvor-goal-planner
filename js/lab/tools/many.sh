#!/bin/bash
# many.sh <dist name> <secs> <tag> <seed> <goals..>: one run of the real worker for each goal, then what every kind of work still finds in its last plan (left.js)
D=$1; S=$2; T=$3; s=$4; shift 4; cd /tmp/m17; for g in "$@"; do bash ev/dseeds.sh $D $g $S ${T}_${g}_ $s; nice -n 3 node -r /tmp/m17/cpuclock.js --max-old-space-size=2300 left.js /tmp/m17/$D/ $g ev/o_D_${T}_${g}_$s.json > ev/left_${T}_${g}_$s.log 2>&1; done; echo end > ev/many_$T.done

#!/bin/bash
# cgs.sh <dist/> <goal of goalsq> <method> <secs> <plan..>: cmpg.js on several plans, one after another, the last lines only
D=$1; G=$2; M=$3; S=$4; shift 4; for f in "$@"; do echo "$(basename $f) $(node -r /tmp/m17/cpuclock.js --max-old-space-size=2300 /tmp/m17/cmpg.js $D $G $f $M $S 1 2>&1 | grep -v '|' | grep -E ' try |^campaign|^[a-z]+ [0-9.]+ ->|rror' | cut -c1-90 | tr '\n' ';')"; done; echo end

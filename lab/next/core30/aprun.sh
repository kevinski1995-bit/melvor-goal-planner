#!/bin/bash
# bash aprun.sh <plan name in pl71> <at once> "<POT TIER FROMH>" ... : x_apoth.js for each, results in ev/ap/
cd /tmp/m17; pl=$1; n=$2; shift 2
for z in "$@"; do set -- $z; echo "$1 $2 $3"; done | xargs -P $n -L 1 bash -c 'XP=/tmp/m17/x_apoth.js POT=$0 TIER=$1 FROMH=$2 DIFF=1 HRS=1 timeout 400 node -r /tmp/m17/cpuclock.js --max-old-space-size=2500 st1.js ${JS:-/tmp/m17/js79b/} /tmp/m17/pl71/'$pl'.json > ev/ap/$0_$1_$2_'$pl'.txt 2>&1'

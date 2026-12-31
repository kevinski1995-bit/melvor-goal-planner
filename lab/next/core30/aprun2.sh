#!/bin/bash
# bash aprun2.sh <plan name in pl71> <at once> <heap MB> "<POT TIER FROMH>" ... : x_apoth.js for each, results in ev/ap/
cd /tmp/m17; pl=$1; n=$2; mb=$3; shift 3
for z in "$@"; do set -- $z; echo "$1 $2 $3"; done | xargs -P $n -L 1 bash -c 'XP=/tmp/m17/x_apoth.js POT=$0 TIER=$1 FROMH=$2 DIFF=5 HRS=1 timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size='$mb' st1.js ${JS:-/tmp/m17/js79b/} /tmp/m17/pl71/'$pl'.json > ev/ap/$0_$1_$2_'$pl'.txt 2>&1'

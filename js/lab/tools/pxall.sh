#!/bin/bash
# pxall.sh <absolute js dir/> <absolute folder> <tag> <parts..>: playx over the given parts of 8, one after the other
J=$1; D=$2; T=$3; shift 3
for i in "$@"; do node --max-old-space-size=2600 /tmp/m17/playx.js $J $D $i/8 > /tmp/m17/px_${T}_$i.log 2>&1; done; echo end > /tmp/m17/px_${T}_end$1.log

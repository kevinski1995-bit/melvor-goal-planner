#!/bin/bash
# rts.sh <plans> <out folder> <goals..>: x_rates.js on plans of a folder, one after the other
cd /tmp/m17; P=$1; O=$2; shift 2; mkdir -p $O; for g in "$@"; do [ -s $O/$g.json ] || RT=/tmp/m17/$O/$g.json FIXES=3000 XP=/tmp/m17/x_rates.js node --max-old-space-size=2500 xp2.js /tmp/m17/dist_132/ /tmp/m17/js57b/ $P/$g.json > $O/$g.txt 2>&1; done; echo done >> $O/done

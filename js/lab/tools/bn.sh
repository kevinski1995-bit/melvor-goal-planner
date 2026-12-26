#!/bin/bash
# bn.sh <core name> <seeds> <secs>: single goals of the bench
cd /home/user/gpd; for g in slay50 pray60 att70 magic75 str70def60 bones2000 claw1 dragon500 gp20m fish85 smith80 mine70 herb75 agil60 rune70; do JS=/tmp/m17/$1/ node --max-old-space-size=2300 js/lab/bench.js 0/1 sm6 $2 $3 "^$g$" 2>&1 | cut -c1-300; done > /tmp/bn_$1.log

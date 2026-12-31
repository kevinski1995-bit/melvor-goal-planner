#!/bin/bash
# x_top2.sh <dist> <js> <plan>: the longest actions and the plots of a plan
cd /tmp/m17
(XP=/tmp/m17/x_top.js N=${N:-25} timeout 55 node -r /tmp/m17/cpuclock.js --max-old-space-size=2500 xp3.js /tmp/m17/$1/ /tmp/m17/$2/ $3 2>&1 | grep -v FIND | cut -c1-200 > /tmp/m17/ev/hf/t_$$.txt) &
(XP=/tmp/m17/x_farm.js timeout 55 node -r /tmp/m17/cpuclock.js --max-old-space-size=2500 xp3.js /tmp/m17/$1/ /tmp/m17/$2/ $3 2>&1 | grep -v FIND | cut -c1-200 | head -20 > /tmp/m17/ev/hf/u_$$.txt) & wait
cat /tmp/m17/ev/hf/t_$$.txt /tmp/m17/ev/hf/u_$$.txt

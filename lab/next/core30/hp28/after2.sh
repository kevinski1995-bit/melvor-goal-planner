#!/bin/bash
# after the bad places: cuts of the stored plans for all skills with masteries and all skills 99 with the newest core
while pgrep -f "cocmp.sh 4 16" > /dev/null || pgrep -f "badrun.sh dist_595" > /dev/null; do sleep 2; done
cd /tmp/m17; for x in a16_130:8 a2_132:12 n6_162:10 k25_171:12; do n=${x%%:*}; echo "$n ${x##*:}"; done | EVEN=1 xargs -P 4 -L 1 bash -c 'bash /tmp/m17/cutonly.sh dist_595 js89b /tmp/m17/mxp28/$0.json $1 > /tmp/hp28/co/mx_$0_dist_595.txt 2>&1'

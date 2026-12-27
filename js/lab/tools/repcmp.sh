#!/bin/bash
# repcmp.sh <list> <js a> <js b> <out>: repairs the plans of a list with two cores (x_rep1.js), one line a goal
cd /tmp/m17; : > $4; for g in $(cat $1); do for j in $2 $3; do echo "$g $j"; done; done | xargs -P 3 -L 1 bash -c 'echo "$0 $1 $(timeout 100 node --max-old-space-size=2000 x_rep1.js /tmp/m17/$1/ /tmp/m17/pl60 $0 | tail -1 | cut -c1-160)" >> '$4
echo done >> $4

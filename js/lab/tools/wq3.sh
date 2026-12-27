#!/bin/bash
cd /tmp/m17; for s in 5 6; do for g in 5 0; do for d in "160 js59j J" "161 js59j DERBY"; do set -- $d; echo "$1 $2 $3 $g $s"; done; done; done | xargs -P 2 -L 1 bash -c 'bash /tmp/m17/w16.sh dist_$0 $1 ev/wcases.json $3 75 $4 $2 /tmp/m17/ev/wq/$2_g$3_s$4.json >> /tmp/m17/ev/wq3.txt 2>&1'

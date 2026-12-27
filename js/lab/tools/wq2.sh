#!/bin/bash
cd /tmp/m17; for s in 1 2 3 4; do for g in 0 5 4; do for d in "151 js59c OLD" "157 js59f NEWF"; do set -- $d; [ -f ev/wq/$3_g${g}_s$s.json ] || echo "$1 $2 $3 $g $s"; done; done; done | xargs -P 3 -L 1 bash -c 'bash /tmp/m17/w16.sh dist_$0 $1 ev/wcases.json $3 75 $4 $2 /tmp/m17/ev/wq/$2_g$3_s$4.json >> /tmp/m17/ev/wq1.txt 2>&1'

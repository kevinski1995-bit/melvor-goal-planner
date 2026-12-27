#!/bin/bash
# pfp.sh <js> <plans> <tag>: does every stored plan play (3 processes), then firsts.json for them
cd /tmp/m17; for k in 0 1 2; do node --max-old-space-size=2200 playx.js /tmp/m17/$1/ /tmp/m17/$2 $k/3 > ev/playx_$3_$k.txt 2>&1 & done; wait; echo "played $(date -u +%T)"; tail -qn1 ev/playx_$3_[012].txt; bash fpipe.sh $1 $2 $3; echo "end $(date -u +%T)"

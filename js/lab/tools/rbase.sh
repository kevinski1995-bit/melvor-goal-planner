#!/bin/bash
# rbase.sh <js> <plans> <tag>: reach.js over all plans without the ones for all skills (they change again)
cd /tmp/m17; export NOT=all20,all30,all40,all50,all60,all70,all80,all90,all99,all99m,all99m_over; for k in 0 1 2; do node --max-old-space-size=2200 reach.js /tmp/m17/$1/ /tmp/m17/$2 $k/3 /tmp/m17/ev/reach$3_$k.json > ev/reach$3_$k.txt 2>&1 & done; wait; date -u; echo done

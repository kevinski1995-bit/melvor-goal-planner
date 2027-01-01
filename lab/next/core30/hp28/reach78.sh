#!/bin/bash
# reach78.sh: the second half of fpipe2.sh (after a restart of the machine): how far each plan gets for the other goals, then the table
cd /tmp/m17; J=js89n; P=pl78; T=78c; date -u
for k in 0 1 2; do echo $k; done | xargs -P 3 -I{} bash -c "node --max-old-space-size=2200 reach.js /tmp/m17/$J/ /tmp/m17/$P {}/3 /tmp/m17/ev/reach${T}_{}.json > ev/reach${T}_{}.txt 2>&1"; date -u
python3 mkfirsts57.py lab/firsts${T}a.json lab/firsts$T.json ev/reach${T}_0.json ev/reach${T}_1.json ev/reach${T}_2.json; date -u; echo done

#!/bin/bash
# chk57.sh <dist> <js> <plans> <letter>: the checks of release candidate 0.5.19: typical goals with every step checked (logic), the goals and states that matter most (fin3), random games planned anew (roam), every stored plan played once (playx)
cd /tmp/m17; D=/tmp/m17/$1; J=/tmp/m17/$2; O=ev/c57; L=$4; rm -f ${O}_*; rm -rf ev/LPC; mkdir -p ev/LPC
for p in 0 1 2; do CHECK=4 SAVEALL=/tmp/m17/ev/LPC/t CASES=/tmp/m17/ev/cases.json node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js $D/ $J/ $p/3 24 25 15 0 5 > ${O}_typ$p.log 2>&1 & done; wait; echo "typ $(date -u +%T)" >> ${O}_steps
for p in 0 1 2; do CHECK=4 SAVEALL=/tmp/m17/ev/LPC/m CASES=/tmp/m17/ev/mcases.json node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js $D/ $J/ $p/3 19 25 15 0 5 > ${O}_mod$p.log 2>&1 & done; wait; echo "mod $(date -u +%T)" >> ${O}_steps
NODE_OPTIONS="-r /tmp/m17/cpuclock.js" bash ev/fin3.sh $D/ $L 3 > ${O}_fin3.log 2>&1; echo "fin3 $(date -u +%T)" >> ${O}_steps
for p in 0 1 2; do node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 roam_h.js $D/ $J/ $p/3 4 40 20 2 9$p > ${O}_roam$p.log 2>&1 & done; wait; echo "roam $(date -u +%T)" >> ${O}_steps
for p in 0 1 2; do node --max-old-space-size=2200 playx.js $J/ /tmp/m17/$3 $p/3 > ${O}_play$p.log 2>&1 & done; wait; echo "play $(date -u +%T)" >> ${O}_steps

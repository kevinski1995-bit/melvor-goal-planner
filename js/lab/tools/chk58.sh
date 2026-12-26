#!/bin/bash
# chk58.sh <dist> <js> <plans> <letter>: as chk57.sh, but of the typical goals only those with thieving and the long ones (the rest ran with the build before, only the food of thieves has changed since then)
cd /tmp/m17; D=/tmp/m17/$1; J=/tmp/m17/$2; O=ev/c58; L=$4; rm -f ${O}_*; rm -rf ev/LPC; mkdir -p ev/LPC
(for g in 8 14; do CHECK=4 SAVEALL=/tmp/m17/ev/LPC/t CASES=/tmp/m17/ev/cases.json ONLY=$g node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js $D/ $J/ 0/1 24 25 15 0 5; done > ${O}_typ0.log 2>&1) &
(for g in 9 0; do CHECK=4 SAVEALL=/tmp/m17/ev/LPC/t CASES=/tmp/m17/ev/cases.json ONLY=$g node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js $D/ $J/ 0/1 24 25 15 0 5; done > ${O}_typ1.log 2>&1) &
(for g in 7 3 6; do CHECK=4 SAVEALL=/tmp/m17/ev/LPC/t CASES=/tmp/m17/ev/cases.json ONLY=$g node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js $D/ $J/ 0/1 24 25 15 0 5; done > ${O}_typ2.log 2>&1) & wait; echo "typ $(date -u +%T)" >> ${O}_steps
for p in 0 1 2; do CHECK=4 SAVEALL=/tmp/m17/ev/LPC/m CASES=/tmp/m17/ev/mcases.json node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js $D/ $J/ $p/3 19 25 15 0 5 > ${O}_mod$p.log 2>&1 & done; wait; echo "mod $(date -u +%T)" >> ${O}_steps
for p in 0 1 2; do node --max-old-space-size=2200 playx.js $J/ /tmp/m17/$3 $p/3 > ${O}_play$p.log 2>&1 & done; wait; echo "play $(date -u +%T)" >> ${O}_steps
NODE_OPTIONS="-r /tmp/m17/cpuclock.js" bash ev/fin3.sh $D/ $L 3 > ${O}_fin3.log 2>&1; echo "fin3 $(date -u +%T)" >> ${O}_steps
for p in 0 1 2; do node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 roam_h.js $D/ $J/ $p/3 4 40 20 2 9$p > ${O}_roam$p.log 2>&1 & done; wait; echo "roam $(date -u +%T)" >> ${O}_steps

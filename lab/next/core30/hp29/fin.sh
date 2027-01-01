#!/bin/bash
# fin617.sh: the last checks of a build: the message of the mod (msgrun), then the lists that were longer than with the released core
cd /tmp/m17; D=$1 O=$2; mkdir -p $O; export D O
{ echo "M 0 120"; echo "M 1 120"; echo "I 0 60"; for s in 270 271; do for x in "few2 30" "few2 12" "hard7 0" "few 8" "s99 14" "few2 18" "hard7 4" "few 14"; do echo "L $x $s"; done; done; echo "L dark3 14 270"; } | xargs -P ${NP:-4} -L 1 bash -c 'case $0 in
M) f=$O/msg_$1.txt; [ -s $f ] || SAVE=$O/msg_$1.json node -r ./cpuclock.js --max-old-space-size=3000 msgrun.js $D/ /tmp/hp18/g16/goals16.json $1 2 $2 5 > $f.part 2>&1 < /dev/null; mv $f.part $f;;
I) f=$O/inc_$1.txt; [ -s $f ] || node -r ./cpuclock.js --max-old-space-size=3000 msgrun.js $D/ /tmp/hp21/goals16_inc.json $1 2 $2 5 > $f.part 2>&1 < /dev/null; mv $f.part $f;;
L) f=$O/${1}_$2_$3.txt; [ -s $f ] || PRE=/tmp/m17/premix.js SAVE=$O/${1}_$2_$3.json timeout 900 node -r ./cpuclock.js --max-old-space-size=3600 firstly.js $D/ ev/$1.json $2 - 40 $3 > $f.part 2>&1 < /dev/null; mv $f.part $f;; esac'

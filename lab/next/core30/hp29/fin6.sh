#!/bin/bash
# fin6.sh <dist> <out folder>: the message of the mod with 16 goals (new, running plan, with income), NP processes
cd /tmp/m17; D=$1 O=$2; mkdir -p $O; export D O
{ echo "M 0 120"; echo "M 1 120"; echo "I 0 60"; } | xargs -P ${NP:-2} -L 1 bash -c 'case $0 in
M) f=$O/msg_$1.txt; [ -s $f ] || SAVE=$O/msg_$1.json node -r ./cpuclock.js --max-old-space-size=3000 msgrun.js $D/ /tmp/hp18/g16/goals16.json $1 2 $2 5 > $f.part 2>&1 < /dev/null; mv $f.part $f;;
I) f=$O/inc_$1.txt; [ -s $f ] || node -r ./cpuclock.js --max-old-space-size=3000 msgrun.js $D/ /tmp/hp21/goals16_inc.json $1 2 $2 5 > $f.part 2>&1 < /dev/null; mv $f.part $f;; esac'

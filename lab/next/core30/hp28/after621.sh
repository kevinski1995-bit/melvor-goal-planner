#!/bin/bash
# after621.sh: when fin617.sh is done: the message of the mod with two more seeds for the new and the released core, then 16 plans cut at 16 places with the new core
cd /tmp/m17; while pgrep -f "fin617.sh dist_621" > /dev/null; do sleep 2; done; O=/tmp/hp28/fin621; export O
{ for s in 6 7; do echo "dist_621 0 $s"; echo "dist_512 0 $s"; echo "dist_621 1 $s"; echo "dist_512 1 $s"; done; } | xargs -P 4 -L 1 bash -c 'f=$O/seed_$0_$1_$2.txt; [ -s $f ] || node -r ./cpuclock.js --max-old-space-size=3000 msgrun.js $0/ /tmp/hp18/g16/goals16.json $1 2 120 $2 > $f.part 2>&1 < /dev/null; mv $f.part $f'
bash /tmp/hp28/cocmp.sh 4 16 "dist_621 js89v" $(grep "dark3_0_132\|dark3_18_130\|dark3_27_132\|few2_12_131\|few2_33_131\|few2_34_132\|hard7_0_132\|near2_11_131\|near2_12_131\|pairs_12_131\|pairs_2_131\|s99_10_132\|s99_1_132\|sm1_0_131\|allfarm_9_131\|few_7_131" /tmp/hp28/co30.lst)
echo all done > /tmp/hp28/after621.txt

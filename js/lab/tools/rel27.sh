#!/bin/bash
# rel27.sh <js> <template .py> <firsts.json> [DRY]: copies everything for 0.5.27 to gpd and commits it on branch release-0.5.27 (parent: release-0.5.25; PLANS=<folder> with the changed plans)
J=/tmp/m17/$1; TP=/tmp/m17/$2; G=/home/user/gpd; cd /tmp/m17
TO="logic.js x_roomy.js x_need.js x_need2.js x_slotl.js x_slotp.js x_len4.js x_fire.js x_chap.js x_chap2.js x_pool.js mkst29.js mk30.py mkd60.sh ab30.sh ab30sum.py mklg17.py mklg18.py mklg20.py lint.sh x_swapall.js x_sole.js x_plan.js x_rest.js x_rest2.js mkrn5.js renew3.js lgsum.py x_sg.js x_room3.js x_room4.js mon3.sh setflags.sh rel27.sh"; PA="p60a p60b p60c p60e p60f p60h p60i $4"
cp $J/search.js $J/planner.js $J/core.js $J/arms.js $J/heaps.js $J/tables.json $J/tables.json.gz $G/js/; cp $TP $G/js/lab/tools/worker_launch.py; cp /tmp/m17/lab/$3 $G/js/firsts.json
for f in $TO; do cp /tmp/m17/$f $G/js/lab/tools/ || echo "missing $f"; done; for f in st29 k29cases k29sub k30cases; do cp /tmp/m17/ev/$f.json $G/js/lab/tools/; done
grep -q "^## 0.5.27" $G/docs/neue-suche.md || cat doc_0527.md >> $G/docs/neue-suche.md
for f in $PA; do cp /tmp/m17/$f.py $G/lab/next/patches/ || echo "missing $f"; done; cp $TP $G/lab/next/patches/
F="js/search.js js/planner.js js/core.js js/arms.js js/heaps.js js/tables.json.gz js/firsts.json docs/neue-suche.md js/lab/tools/worker_launch.py js/lab/tools/st29.json js/lab/tools/k29cases.json js/lab/tools/k29sub.json js/lab/tools/k30cases.json"; for f in $TO; do F="$F js/lab/tools/$f"; done; for f in $PA; do F="$F lab/next/patches/$f.py"; done; F="$F lab/next/patches/$(basename $TP)"
mkdir -p /tmp/m17/noplans; DRY=$DRY bash relcommit3.sh release-0.5.27 db6e8654a94b1abbc0d8057ba53c399c3b3fd0b3 "Goal Planner 0.5.27: a running game whose bank is full gets slots first, in parts that can be paid soon; one of many goals (a mastery pool, a mastery) is planned on its own from the end of the others; plans of up to 450 blocks get the better search" ${PLANS:-/tmp/m17/noplans} $F

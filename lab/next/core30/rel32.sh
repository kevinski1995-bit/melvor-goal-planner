#!/bin/bash
# rel32.sh <js> <template .py> <firsts.json>: the core for 0.5.32: copies everything to gpd and commits it on branch release-0.5.32 (parent: the mod branch with 0.5.31; PLANS=<folder> with the changed plans; DRY=1: only tries; TASK=<file>: also mod/tools/worker_task.py)
J=/tmp/m17/$1; TP=/tmp/m17/$2; G=/home/user/gpd; cd /tmp/m17; PARENT=${PARENT:-501ab135c6134279bfc0b00472496de4f37bb48f}
TO="mkk.sh logic.js xp2.js st1.js lgsum.py take4.py gild9.js rebase3.js replay.js det.sh fpipe2.sh s2runc.sh s2runh.sh hk_long.js hk_noav.js hk_av.js mklg37.py mklg38d.py mkrn16.py x_avow.js x_avlist.js x_blindlist.js x_rate.js x_gp.js x_steps.js x_price.js x_cg.js x_cross.js x_later.js x_bide2.js x_swap.js rel32.sh relcommit3.sh"
PA="p70a p70b p70c p71a p71b p71c p71d p71e p72a p72b p73a p73b p73c p74a p74b p74c p74d p74f p74h p74l p75a p75b p75c $4"
cp $J/search.js $J/planner.js $J/core.js $J/own.js $G/js/; cp $TP $G/js/lab/tools/worker_launch.py; cp /tmp/m17/lab/$3 $G/js/firsts.json; [ -n "$TASK" ] && mkdir -p $G/mod/tools && cp $TASK $G/mod/tools/worker_task.py
for f in $TO; do cp /tmp/m17/$f $G/js/lab/tools/ || echo "missing $f"; done; for f in $PA; do cp /tmp/m17/$f.py $G/lab/next/patches/ || echo "missing $f"; done; cp $TP $G/lab/next/patches/
grep -q "^## 0.5.32" $G/docs/neue-suche.md || cat doc_0532.md >> $G/docs/neue-suche.md
F="js/search.js js/planner.js js/core.js js/own.js js/firsts.json docs/neue-suche.md js/lab/tools/worker_launch.py ${TASK:+mod/tools/worker_task.py}"; for f in $TO; do F="$F js/lab/tools/$f"; done; for f in $PA; do F="$F lab/next/patches/$f.py"; done; F="$F lab/next/patches/$(basename $TP)"
mkdir -p /tmp/m17/noplans; DRY=$DRY bash relcommit3.sh release-0.5.32 $PARENT "Goal Planner 0.5.32: tablets are really made when a move wants them, steps without an aim get one, long steps wait for the first tablets, prices of money and of several recipes at once are the real ones" ${PLANS:-/tmp/m17/noplans} $F

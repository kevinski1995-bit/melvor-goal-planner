#!/bin/bash
# rel22.sh <js> <template .py> [DRY]: copies everything for 0.5.22 to gpd and commits it on branch release-0.5.22
J=/tmp/m17/$1; TP=/tmp/m17/$2; G=/home/user/gpd; TO="checks.js logic.js recheck.js groom1.js dup.py over.py relcommit3.sh xp1.js x_crit.js x_ext.js x_pot.js x_bst.js x_merge.js x_xp.js x_fm.js x_ty.js den.py getplan.py mkden.py mkrel.py relsum.py wrap.js typ60.sh dennames.json"
PA="p56a p56b p56c p56g p56h p56i p56j p56k"; cp $J/search.js $J/planner.js $G/js/; cp $TP $G/js/lab/tools/worker_launch.py
for f in $TO; do if [ -f /tmp/m17/$f ]; then cp /tmp/m17/$f $G/js/lab/tools/; elif [ -f /tmp/m17/ev/$f ]; then cp /tmp/m17/ev/$f $G/js/lab/tools/; else echo "missing $f"; fi; done; cp /tmp/m17/ev/sumcases.json /tmp/m17/ev/starcases.json $G/js/lab/tools/
for f in $PA; do cp /tmp/m17/$f.py $G/lab/next/patches/ || echo "missing $f"; done; cp $TP $G/lab/next/patches/
cd /tmp/m17; F="js/search.js js/planner.js docs/neue-suche.md js/lab/tools/worker_launch.py js/lab/tools/sumcases.json js/lab/tools/starcases.json"; for f in $TO; do F="$F js/lab/tools/$f"; done; for f in $PA; do F="$F lab/next/patches/$f.py"; done; F="$F lab/next/patches/$(basename $TP)"
DRY=$3 bash relcommit3.sh release-0.5.22 a588b723b5e2700a8b9b59bba481808169982414 "Goal Planner 0.5.22: Summoning trained by using tablets, stardust where it gives the most XP, gloves in rounds" /tmp/m17/pl57new $F

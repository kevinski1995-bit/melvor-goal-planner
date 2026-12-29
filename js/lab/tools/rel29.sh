#!/bin/bash
# rel29.sh <js> <template .py> <firsts.json> [DRY]: copies everything for 0.5.29 to gpd and commits it on branch release-0.5.29 (parent: release-0.5.27; PLANS=<folder> with the changed plans)
J=/tmp/m17/$1; TP=/tmp/m17/$2; G=/home/user/gpd; cd /tmp/m17
TO="logic.js mklg22.py lgsum.py lsum.py lint.sh mk3.sh t164.sh stg.sh x_gpnow.js x_prel.js x_free.js x_up.js x_mkfull.js x_gpswap.js x_qp.js x_sg.js x_harn5.js mkh.sh x_bide.js x_offers.js x_pairs.js x_gems.js x_acts.js x_sgh.js x_h1.js x_h2.js undump.js mon3.sh setflags.sh rel29.sh"; PA="p60j p60k p60l p60m p60n $4"
cp $J/search.js $J/planner.js $J/core.js $J/arms.js $J/heaps.js $J/tables.json $J/tables.json.gz $G/js/; cp $TP $G/js/lab/tools/worker_launch.py; cp /tmp/m17/lab/$3 $G/js/firsts.json
for f in $TO; do cp /tmp/m17/$f $G/js/lab/tools/ || echo "missing $f"; done; for f in real29 r29cases full29 f29cases; do cp /tmp/m17/ev/$f.json $G/js/lab/tools/; done
grep -q "^## 0.5.29" $G/docs/neue-suche.md || cat doc_0529.md >> $G/docs/neue-suche.md
for f in $PA; do cp /tmp/m17/$f.py $G/lab/next/patches/ || echo "missing $f"; done; cp $TP $G/lab/next/patches/
F="js/search.js js/planner.js js/core.js js/arms.js js/heaps.js js/tables.json.gz js/firsts.json docs/neue-suche.md js/lab/tools/worker_launch.py js/lab/tools/real29.json js/lab/tools/r29cases.json js/lab/tools/full29.json js/lab/tools/f29cases.json"; for f in $TO; do F="$F js/lab/tools/$f"; done; for f in $PA; do F="$F lab/next/patches/$f.py"; done; F="$F lab/next/patches/$(basename $TP)"
mkdir -p /tmp/m17/noplans; DRY=$DRY bash relcommit3.sh release-0.5.29 307e81c8b3bcbafe5f67253d25e54f20b106c545 "Goal Planner 0.5.29: only what stays in the bank after selling counts; with fewer than ten places free the plan begins with the quickest way to money and buys every slot as soon as it is paid; many item goals get the best mix of actions and the better search" ${PLANS:-/tmp/m17/noplans} $F

#!/bin/bash
# rel8.sh <worker template> <dist folder> <js folder> <plans> <tag>: from a folder of plans to a finished build: plans with waiting blocks (<plans>s), lab/firsts<tag>.json, dist, main plans for the checks (chkp<tag>). Log /tmp/m17/rel8.log
PM=$1; OUT=$2; J=$3; PL=$4; TG=$5; cd /tmp/m17; exec > /tmp/m17/rel8.log 2>&1; date -u; rm -rf ${PL}s chkp$TG; cp -r $PL ${PL}s
( for i in 0 1 2; do (cd $J; node --max-old-space-size=2200 secure.js /tmp/m17/${PL}s $i/3 > /tmp/m17/sec8_$i.log 2>&1) & done; wait ); tail -qn 1 sec8_0.log sec8_1.log sec8_2.log | cut -c1-200; date -u
(cd $J; node --max-old-space-size=2200 firsts.js /tmp/m17/lab/firsts$TG.json /tmp/m17/${PL}s | tail -n 2 | cut -c1-200); ls -la lab/firsts$TG.json; date -u
FIRSTS=/tmp/m17/lab/firsts$TG.json PATCH=$PM PLANS=${PL}s bash /tmp/m17/mkdisth.sh $J $OUT | tail -n 2; date -u
mkdir -p chkp$TG; for f in chkp4/*.json; do cp ${PL}s/$(basename $f) chkp$TG/; done; ls chkp$TG | wc -l; echo ready

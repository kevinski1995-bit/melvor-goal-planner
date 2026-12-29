#!/bin/bash
# rel8b.sh <worker template> <dist folder> <js folder> <plans> <tag>: the second half of rel8.sh (after a restart of the computer): firsts, dist, main plans for the checks
PM=$1; OUT=$2; J=$3; PL=$4; TG=$5; cd /tmp/m17; exec >> /tmp/m17/rel8.log 2>&1; date -u
(cd $J; node --max-old-space-size=2200 firsts.js /tmp/m17/lab/firsts$TG.json /tmp/m17/${PL}s | tail -n 2 | cut -c1-200); ls -la lab/firsts$TG.json; date -u
FIRSTS=/tmp/m17/lab/firsts$TG.json PATCH=$PM PLANS=${PL}s bash /tmp/m17/mkdisth.sh $J $OUT | tail -n 2; date -u
mkdir -p chkp$TG; for f in chkp4/*.json; do cp ${PL}s/$(basename $f) chkp$TG/; done; ls chkp$TG | wc -l; echo ready

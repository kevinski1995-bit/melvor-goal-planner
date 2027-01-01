#!/bin/bash
# ahe.sh <plan file> <out folder> [dist] [js] [playx]: another tool on one plan file
f=$1 o=$2/$(basename $1 .json).txt; mkdir -p $2; [ -s $o ] || { cd /tmp/m17; RES=1 X=${5:-playx262.js} W=1200 timeout 200 bash /tmp/hp29/mv.sh $f ${3:-dist_698} ${4:-js91b} > $o.part 2>&1; mv $o.part $o; }

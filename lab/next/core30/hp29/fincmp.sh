#!/bin/bash
# fincmp.sh <folder a> <folder b>: the runs of fin617 of two builds side by side
for f in $2/*.txt; do n=$(basename $f .txt); g=$1/$n.txt; a=$([ -f $g ] && grep "^PLAN" $g | awk '{print $2":"$5}' | sed -n '1p;$p' | tr '\n' ' '); b=$(grep "^PLAN" $f | awk '{print $2":"$5}' | sed -n '1p;$p' | tr '\n' ' '); echo "$n | $a | $b"; done

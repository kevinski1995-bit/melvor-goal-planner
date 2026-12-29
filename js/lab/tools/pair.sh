#!/bin/bash
# pair.sh <dist A/> <dist B/> <name A> <name B> <goal> <secs> <seeds..>: two builds of the mod's worker with the same goal, side by side for every seed; results <name>_<goal>_<seed>.log
cd /tmp/m17/ev; A=$1; B=$2; a=$3; b=$4; G=$5; S=$6; shift 6
for s in "$@"; do ./one2.sh $A $G $S ${a}_${G}_$s $s & ./one2.sh $B $G $S ${b}_${G}_$s $s & wait; done; echo end > /tmp/m17/ev/pair_${a}_${b}_$G.done

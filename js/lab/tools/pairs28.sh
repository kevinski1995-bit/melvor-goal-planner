#!/bin/bash
# pairs28.sh <dist A/> <dist B/> <name A> <name B>: the pairs that matter most before a release, one after the other
cd /tmp/m17/ev; A=$1; B=$2; a=$3; b=$4
./pair.sh $A $B $a $b all_99 120 5 6
K=kko14.js POOLS=10 ./pair.sh $A $B ${a}o ${b}o all_99m 120 5 6
./pair.sh $A $B $a $b all_80 60 5 6
./pair.sh $A $B $a $b all_60 60 5 6
echo end > pairs_${a}_$b.done

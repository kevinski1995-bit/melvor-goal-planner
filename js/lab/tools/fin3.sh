#!/bin/bash
# fin3.sh (clock of the CPU, table of the jobs) <dist/> <letter> <processes>: the worker of a finished build with the goals and states that matter most, several at a time; results <letter>_*.log
D=$1; L=$2; cd /tmp/m17/ev
cat > /tmp/m17/ev/$L.q <<Q
K=kko19.js ./one3.sh $D all_99 120 ${L}_all99
K=kko19.js ./one3.sh $D all_99m 150 ${L}_all99m
K=kko19.js POOLS=10 ./one3.sh $D all_99m 120 ${L}_over
K=kko19.js ./one3.sh $D all_80 60 ${L}_all80
K=kko19.js ./one3.sh $D all_60 60 ${L}_all60
K=kko19.js ./one3.sh $D item_Terran_God_Platebody 60 ${L}_terran
K=kko19.js ./one3.sh $D item_Elder_Crown 90 ${L}_crown
K=kko19.js ./one3.sh $D dung_Impending 120 ${L}_event
K=kko19.js ./one3.sh $D mast_Strawberry_Cake 60 ${L}_straw
K=kko19.js ./one3.sh $D own_LavaJump 60 ${L}_lava
./full.sh $D all_99 60 ${L}_full 46 48 28 817000
./mid.sh $D all_99 60 /tmp/m17/ev/mrx_all99_3.json ${L}_m3
./mid.sh $D all_99 60 /tmp/m17/ev/mrx_all99_150.json ${L}_m150
./mid.sh $D all_99 60 /tmp/m17/ev/mrx_all99_800.json ${L}_m800
Q
xargs -a $L.q -d '\n' -P ${3:-3} -I{} bash -c "{}"; echo end > $L.done

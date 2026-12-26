#!/bin/bash
# rollo2.sh <dist folder> <core folder> <hops> <secs> <name>: rolling test of + Masteries 99 with the overflow mod (first plan 60 s, then after every step anew)
D=$1/; C=$2; N=$5; cd /tmp/m17/ev; export POOLS=10; K=kko14.js ./one2.sh $D all_99m 60 ${N}_0 5; [ -f ${N}_0.json ] || { echo "no first plan" > $N.roll; exit 1; }
TAB=${D}tables.json CORE=$C MIDJS=/tmp/m17/mid21.js KKO=kko18.js GM=all_99m GT=all99m ./roll7.sh $D ${N}_0.json st_k10.json 0 $3 $4 $N

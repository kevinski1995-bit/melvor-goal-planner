#!/bin/bash
# mpall.sh <dist> <js> <out folder> <list of names> <processes> <folder with new plans>..: mixpol.sh for every name whose result is not there yet
D=$1 J=$2 O=$3 L=$4 P=$5; shift 5; F="$*"; export D J O F
xargs -P $P -I{} bash -c '[ -s $O/{}.json ] || bash /tmp/m17/mixpol.sh $D $J {} $O $F > /tmp/hp28/mp/{}.txt 2>&1' < $L

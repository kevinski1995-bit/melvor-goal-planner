#!/bin/bash
# cgq.sh <dist> <js> <tag> <file with lines "case only seed secs cuts">: cutg2.sh for each, four at a time, output /tmp/hp16/<tag>_<case>_<only>_<seed>.txt, plans in /tmp/hp16/plans_<tag>
export D=$1 J=$2 G=$3
xargs -P 4 -L 1 bash -c 'O=/tmp/hp16/plans_$G /tmp/m17/cutg2.sh $D $J $0 $1 $2 $3 $4 > /tmp/hp16/${G}_$0_$1_$2.txt 2>&1' < $4

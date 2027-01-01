#!/bin/bash
# lb4.sh <dist> <out folder> "<indices of lateB>" <seed>: late states, 40 s
mkdir -p $2; for i in $3; do bash /tmp/hp29/fl.sh $1 $2 lateB $i $4; done

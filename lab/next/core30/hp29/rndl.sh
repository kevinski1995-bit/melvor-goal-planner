#!/bin/bash
# rndl.sh <dist> <js> <tag> <list file> <processes>: lines "J <i> <secs>" (joint list i of ev/rnd1J) or "S <i> <secs>" (single i of ev/rnd1S), one ORDER line each in /tmp/hp29/rnd_<tag>/
export D=$1 J=$2 G=$3; mkdir -p /tmp/hp29/rnd_$G; export EVD=$D EVJ=$J
xargs -a $4 -P $5 -L 1 bash -c 'f=/tmp/hp29/rnd_$G/$0_$1.txt; [ -s $f ] || { bash /tmp/m17/ordrun.sh $D rnd1$0 $1 $2 401 rl$G$0 > $f.part 2>&1 < /dev/null; mv $f.part $f; }'

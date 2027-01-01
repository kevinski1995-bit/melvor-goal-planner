#!/bin/bash
# ab.sh <case> <secs> "<indices>" "<seeds>" <dist a> <dist b>: both builds from scratch on the same lists and seeds, three at once; /tmp/hp29/ab/<dist>_<case>_<i>_<seed>.log
C=$1 S=$2 I="$3" E="$4" A=$5 B=$6; mkdir -p /tmp/hp29/ab; cd /tmp/m17; for e in $E; do for i in $I; do for d in $A $B; do echo "$d $i $e"; done; done; done | xargs -P ${NP:-3} -L 1 bash -c 'f=/tmp/hp29/ab/${0}_'$C'_$1_$2; [ -s $f.ok ] || { SAVE=$f.json timeout 900 node -r ./cpuclock.js --max-old-space-size=2600 firstly.js $0/ ev/'$C'.json $1 - '$S' $2 > $f.log 2>&1 < /dev/null; echo ok > $f.ok; }'

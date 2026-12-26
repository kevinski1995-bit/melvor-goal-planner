#!/bin/bash
# trios.sh <secs> <seed> "<goals>" <dist:tag:mates> ..: trio.sh for all goals and variants one after another; end: ev/trios_<first tag>.done
S=$1; s=$2; G=$3; shift 3; for g in $G; do for v in "$@"; do IFS=: read d t m <<< "$v"; bash /tmp/m17/ev/trio.sh $d $g $S $t $s $m; done; done; echo end > /tmp/m17/ev/trios_$t.done

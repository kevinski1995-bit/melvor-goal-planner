#!/bin/bash
# many5.sh <dist name> <secs> <tag> <seed> <goals..>: like many.sh without left.js, with the table of jobs at the end of each log (kkoc5)
D=$1; S=$2; T=$3; s=$4; shift 4; cd /tmp/m17; for g in "$@"; do bash ev/dseeds5.sh $D $g $S ${T}_${g}_ $s; done; echo end > ev/many_$T.done

#!/bin/bash
# xw.sh <dist> <js> <cases> <secs> <tag> <jobs> <"idx seed" ..>: a pool of jobs
D=$1 J=$2 C=$3 S=$4 T=$5 N=$6; shift 6; printf '%s\n' "$@" | xargs -P $N -L 1 bash -c '/tmp/m17/v79.sh '"$D $J $C"' $0 '"$S"' $1 '"$T"'s$1'

#!/bin/bash
# xv.sh <dist no> <js> <cases file> <secs> <seed> <tag> <idx ..>: one after the other
D=$1 J=$2 C=$3 S=$4 X=$5 T=$6; shift 6; for i in "$@"; do /tmp/m17/v79.sh $D $J $C $i $S $X $T; done

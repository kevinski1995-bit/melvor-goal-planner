#!/bin/bash
# outl.sh <dist> <js> <seed> <case:only>...: plans from scratch with the cuts of the cloud list (cutg2.sh), one after the other
D=$1 J=$2 S=$3; shift 3; mkdir -p /tmp/hp24/cg; for x in "$@"; do c=${x%%:*} o=${x##*:}; O=/tmp/hp24/cg bash /tmp/m17/cutg2.sh $D $J $c $o $S 30 16 > /tmp/hp24/cg/${c}_${o}_${S}_$D.txt 2>&1 < /dev/null; done

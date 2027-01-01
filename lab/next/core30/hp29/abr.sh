#!/bin/bash
# abr.sh <case> "<indices>" "<seeds>" <dists...>: the lines of ab.sh side by side
C=$1 I="$2" E="$3"; shift 3
for i in $I; do for s in $E; do o="$C $i $s"; for d in "$@"; do f=/tmp/hp29/ab/${d}_${C}_${i}_$s.log; if [ -s $f ]; then k=$([ -s ${f%.log}.ok ] && echo "" || echo "*"); o="$o | $d$k $(grep "^PLAN" $f | awk '{print $2":"$5}' | sed -n '1p;$p' | tr '\n' ' ' | cut -c1-60)"; else o="$o | $d -"; fi; done; echo "$o"; done; done

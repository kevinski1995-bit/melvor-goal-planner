#!/bin/bash
# cocmp.sh <processes> <cuts> <"dist js" ;-list, e.g. "dist_586 js88s;dist_587 js88t"> <plan files..>: the same cuts of the same plans with two cores (cutonly.sh) -> /tmp/hp28/co/<plan>_<dist>.txt
P=$1 N=$2 L=$3; shift 3; export N EVEN=1
for f in "$@"; do IFS=';'; for x in $L; do unset IFS; echo "$f $x"; done; unset IFS; done | xargs -P $P -L 1 bash -c 'n=$(basename $0 .json); o=/tmp/hp28/co/${n}_$1.txt; [ -s $o ] || { bash /tmp/m17/cutonly.sh $1 $2 $0 $N > $o.part 2>&1; mv $o.part $o; }'

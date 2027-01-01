#!/bin/bash
# badrun.sh <dist> <js> <processes> <folder of plans> <plan:K> ..: places where a cut plan went wrong, once more with another core (x110.sh) -> /tmp/hp17/b_<dist>_<plan>_<K>.txt
export D=$1 J=$2; P=$3 F=$4; shift 4; export F
for x in "$@"; do echo $x; done | xargs -P $P -I{} bash -c 'x={}; n=${x%%:*}; K=${x##*:}; bash /tmp/hp17/x110.sh $F/$n.json $K b_${D}_${n}_$K T0=1 EVEN=1'

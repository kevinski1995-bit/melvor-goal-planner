#!/bin/bash
# mixall.sh <dist> <js> <part/parts> <out>: mixrep.sh over the stored mixtures (cuts77 before cuts)
cd /tmp/m17; p=${3%/*} n=${3#*/} i=0; for f in $(ls cuts); do [ $((i % n)) = $p ] && { g=cuts/$f; [ -f cuts77/$f ] && g=cuts77/$f; bash mixrep.sh $1 $2 /tmp/m17/$g >> $4.$p.txt; }; i=$((i + 1)); done; echo done >> $4.$p.txt

#!/bin/bash
# scants.sh <out folder> <cuts per plan> <modes> <plan files..>: playx196 on many plans, D= J= exported, four at a time
o=$1 c=$2 m=$3; shift 3; mkdir -p $o; cd /tmp/m17
f() { n=$(basename $1 .json); [ -s $4/$n.txt ] && return; k=$(python3 -I -c "
import json,sys
g=json.load(open(sys.argv[1]))['plan']['genes']; n=len(g); c=int(sys.argv[2]); print(n, ','.join(str(x) for x in sorted({max(1,int(n*(i+0.5)/c)) for i in range(c)})))" $1 $2); set -- $1 $2 $3 $4 $k; r=1.4; [ $5 -gt 300 ] && r=1
  env K=$6 MODES=$3 RES=$r T0=1 EVEN=1 PLAYX=/tmp/m17/playx196.js PLAYB=$1 timeout 400 node --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep "SCANT\|does not\|crash" | cut -c1-600 > $4/$n.part; mv $4/$n.part $4/$n.txt; }; export -f f
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c "f {} $c $m $o"; echo done > $o/done

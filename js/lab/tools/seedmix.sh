#!/bin/bash
# seedmix.sh <dist> <js> <out dir> <plan files ..>: `seeded` on every plan (x_seed.js), the plan is written to <out dir>/<name>, what changed to <name>.txt
cd /tmp/m17; D=$1 J=$2 O=$3; shift 3; mkdir -p $O; export D J O
printf '%s\n' "$@" | xargs -P ${PAR:-2} -I{} bash -c 'f={}; b=$(basename $f); n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))[\"genes\"]))" $f); r=; [ $n -gt 300 ] && r=1; RES=$r OUT=$O/$b XP=/tmp/m17/x_seed.js timeout 150 node --max-old-space-size=2500 xp4.js /tmp/m17/$D/ /tmp/m17/$J/ $f 2>&1 | grep -v FIND | cut -c1-240 > $O/$b.txt'

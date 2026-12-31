#!/bin/bash
# mixchk.sh <dist> <js> <out dir> <plan files ..>: every plan played as the worker does it (reserve 1 over 300 steps, else 1.4), one line each: file, stored h, played h, hours with potions
cd /tmp/m17; D=$1 J=$2 O=$3; shift 3; mkdir -p $O; export D J O
printf '%s\n' "$@" | xargs -P ${PAR:-3} -I{} bash -c 'f={}; b=$(basename $f); read s n < <(python3 -I -c "
import json,sys
d=json.load(open(sys.argv[1])); d=d.get(\"plan\",d); print(round(d[\"seconds\"]/3600,2),len(d[\"genes\"]))" $f); r=; [ $n -gt 300 ] && r=1; l=$(RES=$r XP=/tmp/m17/${XM:-x_potsum.js} timeout 100 node --max-old-space-size=2500 xp4.js /tmp/m17/$D/ /tmp/m17/$J/ $f 2>&1 | grep -v FIND | tail -n 1 | cut -c1-200); echo "$b stored $s genes $n | $l" > $O/$b.txt'
cat $O/*.txt

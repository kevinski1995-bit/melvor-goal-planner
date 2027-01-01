#!/bin/bash
# mixpol.sh <dist> <js> <name of cuts/> <out folder> <folder with new plans>..: the best of the stored and the new plans of a mixture under the rules of the core given, moves attune and useless, without idle steps (playx169.js)
cd /tmp/m17; D=$1 J=$2 N=$3 O=$4; shift 4; F=/tmp/m17/cuts/$N.json; for d in "$@"; do for f in $d/${N}_[0-9]*.json; do [ -f $f ] && F=$F,$f; done; done; n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))['plan']['genes']))" cuts/$N.json); r=1.4; [ $n -gt 300 ] && r=1
NAME=$N FILES=$F OUT=$O/$N.json PLAYB=/tmp/m17/cuts/$N.json PLAYX=/tmp/m17/playx169.js RES=$r timeout 400 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep "^MIXP\|^CAND\|^NONE\|the end\|rror" | cut -c1-300

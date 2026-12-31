#!/bin/bash
# p70.sh <dist> <js> <out prefix> <tool>: lines "plan K,K,.." from stdin, each a run of playx70 (cuts mended, reseed, whilst)
D=$1 J=$2 O=$3 X=${4:-playx70.js}; cd /tmp/m17
while read -r p k; do [ -n "$p" ] || continue; PLAYB=/tmp/m17/cuts/$p.json PLAYX=/tmp/m17/$X KS=$k RES=1 ALL=1 timeout 300 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v "FIND\|now row" | cut -c1-220 | sed "s/^/$p /" > ${O}_$p.txt; done

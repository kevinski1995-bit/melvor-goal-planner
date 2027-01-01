#!/bin/bash
# mp36.sh <dist> <js> <processes>: the plans of cloud list 36 that are shorter than the stored mixtures (mxp28), played with the core given, without idle steps (playx169.js, a short attune)
cd /tmp/m17; export D=$1 J=$2
python3 -I - > /tmp/hp28/mp36.lst <<'PY'
import json,os
A='/tmp/hp28/mx36'; B='/tmp/m17/mxp28'; L=[]
for f in sorted(os.listdir(A)):
    n='_'.join(f[:-5].split('_')[:-1]); a=json.load(open(f'{B}/{n}.json'))['plan']['seconds']; b=json.load(open(f'{A}/{f}'))['plan']['seconds']
    if b<a-60: L.append((b-a,n,f))
for x in sorted(L): print(x[1],x[2])
PY
xargs -P $3 -L 1 bash -c 'N=$0; F=$1; [ -s /tmp/hp28/mxp36/$N.json ] && exit 0; n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))[\"plan\"][\"genes\"]))" /tmp/hp28/mx36/$F); r=1.4; [ $n -gt 300 ] && r=1
SECS=2 NAME=$N FILES=/tmp/hp28/mx36/$F OUT=/tmp/hp28/mxp36/$N.json PLAYB=/tmp/m17/cuts/$N.json PLAYX=/tmp/m17/playx169.js RES=$r timeout 400 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep "^MIXP\|^CAND\|^NONE\|the end\|rror" | cut -c1-300 > /tmp/hp28/mp36/$N.txt' < /tmp/hp28/mp36.lst

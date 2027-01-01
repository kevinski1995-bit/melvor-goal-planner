#!/bin/bash
# cutg3.sh (cutg2.sh that also prints the plan when a cut goes wrong) <dist> <js> <cases> <only> <seed> <secs> <cuts>: a plan from scratch (logic.js without hops, <secs> of search), then cut without chance at <cuts> places and the rest mended as the worker does it (playx105): lines for cutjoin.py. O=: folder for the plans
cd /tmp/m17; D=$1 J=$2 C=$3 g=$4 s=$5 S=$6 n=$7; O=${O:-/tmp/cutg}; mkdir -p $O; b=$O/${C}_${g}_$s
SAVEALL=$b CHECK=1 STAGES=1 CASES=/tmp/m17/ev/$C.json ONLY=$g timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 $S 5 0 $s 2>&1 < /dev/null | grep "^STAGES\|^g[0-9]\|^BAD\|rror\|crash" | cut -c1-400
f=${b}_g${g}_0.json; [ -f $f ] || { echo "no plan"; exit; }
read step r < <(python3 -I -c "
import json,sys
d=json.load(open(sys.argv[1])); json.dump({'state':d['state'],'goals':d['goals'],'plan':{k:d.get(k) for k in ('genes','seconds','loot','begun')}},open(sys.argv[2],'w')); n=len(d['genes']); print(max(1,round(n/(int(sys.argv[3])+1))),1 if n>300 else 1.4)" $f $b.json $n)
WHOLE=1 PLAYB=$b.json PLAYX=/tmp/m17/playx105.js STEP=$step RES=$r SHED=2 MOVES=recover ALL=1 timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v FIND | cut -c1-240 | tee $b.cuts.txt
# a cut that makes the plan much longer, or finds none: the plan itself (gzip, base64), to be looked at with playx110/134/135 (undo: undump3.py)
python3 -I -c "
import sys,re,gzip,base64
bad=[]
for l in open(sys.argv[1],errors='replace'):
    m=re.match(r'K (\d+) rest ([\d.]+) .* mended ([\d.]+)',l); n=re.match(r'K (\d+) no plan',l)
    if n: bad.append(n.group(1)+'!')
    elif m and float(m.group(3))>1.03*float(m.group(2))+1: bad.append(m.group(1))
if bad: print('PLANGZ',sys.argv[3],','.join(bad),base64.b64encode(gzip.compress(open(sys.argv[2],'rb').read(),9)).decode())
" $b.cuts.txt $b.json ${C}_${g}_$s

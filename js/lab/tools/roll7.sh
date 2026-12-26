#!/bin/bash
# roll7.sh (env I0: number of the first hop) <dist/> <plan result .json> <raw state .json> <hop hours> <hops> <secs per plan> <name>: a running game in the real worker: play the plan to the end of its next step (<hop hours> is not used), plan anew, and so on. What does the whole take in the end?
cd /tmp/m17/ev; P=$2; S=$3; N=$7; : > $N.roll; echo ${AT0:-0} > $N.at
for i in $(seq ${I0:-1} $5); do
  H=$(python3 -c "import json;b=json.load(open('$P'))['blocks'];print(('%.6f'%next(((x['t']+x['dt'])/3600 for x in b if x['dt']>=30),0.2)).rstrip('0').rstrip('.'))")
  LUCK=${LUCK:+$((LUCK * 100 + i))} node --max-old-space-size=2400 ${MIDJS:-/tmp/m17/mid15.js} ${CORE:-/tmp/m17/jh} $P $S $H $N.s$i ${GT:-all99} > $N.m$i.log 2>&1 || { echo "mid failed $(tail -n 3 $N.m$i.log | cut -c1-200)" >> $N.roll; exit 1; }
  M=$N.s${i}_$H.json; [ -f $M ] || { echo "no state" >> $N.roll; exit 1; }; S=$N.st$i.json; python3 -c "import json;json.dump(json.load(open('$M'))['state'],open('$S','w'))"; W=$P
  ./mid.sh $1 ${GM:-all_99} $6 /tmp/m17/ev/$M $N.p$i $i; P=$N.p$i.json
  python3 - >> $N.roll <<Q
import json
w=json.load(open('$W')); s=json.load(open('$M')); d=json.load(open('$P')); at=float(open('$N.at').read())+(w['seconds']-s['seconds'])/3600; open('$N.at','w').write(str(at))
print('hop',$i,'at %.1f h, rest expected %.1f planned %.1f + %.1f, in all %.1f'%(at,s['seconds']/3600,d['seconds']/3600,d.get('sold',0)/3600,at+d['seconds']/3600),'slots',s['state']['bank'],'filled',s['state']['occ'],'gp %.2fM'%(s['state']['gp']/1e6),'next slots',[(round(b['t']/3600,1),b['slots']) for b in d['blocks'] if b.get('slots')][:3])
if '${STEPS:-0}'!='0': print('    ',' | '.join(('%dm %s %s'%(round(b['dt']/60),str(b.get('act') or b.get('own') or b.get('k') or '').split(':')[-1],json.dumps({k:v for k,v in (b.get('cond') or {}).items() if k!='t'})[:60].replace('melvorD:','').replace('melvorF:','')) if not b.get('slots') else 'SLOTS %d'%b['slots']) for b in d['blocks'][:int('${STEPS:-0}')]))
Q
done; echo end >> $N.roll

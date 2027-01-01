#!/usr/bin/env python3
"""lateval.py <folder> <cmd,..> <case> [n]: two goals together against each of them alone (ev/<case>.idx.json): longer than both one behind the other, or shorter than one alone"""
import sys,glob,re,json,collections
F,C,N=sys.argv[1:4]; n=int(sys.argv[4]) if len(sys.argv)>4 else 12; R=collections.defaultdict(list); L=json.load(open(f'/tmp/m17/ev/{N}.json')); I=json.load(open(f'/tmp/m17/ev/{N}.idx.json')); bad=[]
for c in C.split(','):
    for f in glob.glob(f'{F}/check-*-{c}-*.txt'):
        t=None
        for l in open(f,errors='replace'):
            if l.startswith('CMP58'): t=l.split()[1:]
            elif l.startswith('STAGES') and t and t[0]==N:
                z=re.findall(r'([\d.]+) s (\w+) ([\d.]+)',l)
                if z: R[int(t[1])].append(float(z[-1][2]))
                else: bad.append((t,l[:150]))
                t=None
nm=lambda g:(g.get('skill') or g.get('item') or g.get('dungeon') or g['t']).split(':')[-1]+str(g.get('level',''))
q=[]
for p,a,b in I:
    if R[p] and R[a] and R[b]:
        P,A,B=(min(R[x]) for x in (p,a,b)); q.append((P/(A+B) if A+B else 1,P/max(A,B) if max(A,B) else 1,p,L[p][0].split('/')[-1][:-5],nm(L[p][1][0]),nm(L[p][1][1]),A,B,P,max(R[p])))
q.sort(reverse=True); print(len(R),'lists',len(q),'pairs; longer than the sum:',sum(x[0]>1.001 for x in q),'over 2 %:',sum(x[0]>1.02 for x in q),'| shorter than a part:',sum(x[1]<.999 for x in q),'under 0.98:',sum(x[1]<.98 for x in q),'| without a plan:',len(bad))
for x in q[:n]: print('sum  %.3f %d %s %s + %s: %.2f + %.2f -> %.2f (%.2f)'%(x[0],*x[2:]))
for x in sorted(q,key=lambda z:z[1])[:n]: print('part %.3f %d %s %s + %s: %.2f , %.2f -> %.2f (%.2f)'%(x[1],*x[2:]))
for t,l in bad[:5]: print('BAD',t,l)
s=[abs(max(v)/min(v)-1) for v in R.values() if len(v)>1 and min(v)>0]; print('spread of the seeds: mean %.2f %%, max %.1f %%'%(100*sum(s)/max(1,len(s)),100*max(s,default=0)))

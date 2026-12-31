#!/usr/bin/env python3
"""hopsum.py <folder,prefix>: runs of hop86.q/cmp86.q: per build and case the first plan (h) and what a new calculation after a step changes: without anything by chance, with chance (*), after the player did something else (!)"""
import sys,os,re,collections
d,p=sys.argv[1].split(','); R=collections.defaultdict(dict); 
for f in sorted(os.listdir(d)):
    if not f.startswith(p): continue
    key=None
    for l in open(d+'/'+f,errors='replace'):
        m=re.match(r'HOP\d+ (\S+) (\d+) (\d+) (\S+)',l)      # HOP63 <file> <case> <seed> <build>
        if m: key=(m[1]+' '+m[2],m[4],int(m[3])); continue
        if key and re.match(r'g\d+ ',l):
            x=re.search(r'(\d+) plans?, ([\d.]+) h',l); first=float(x[2]) if x else None; H=[]
            for h in re.finditer(r'\| ((?:in )?\d+[*!]*)(?: slots \S+)?: ([\d.]+) -> ([\d.]+)',l): H.append((h[1],float(h[2]),float(h[3])))
            R[key[0],key[2]][key[1]]=(first,H); key=None
        elif key and l.startswith('BAD'): print('BAD',key,l[:200].strip())
D=sorted({b for v in R.values() for b in v}); T={b:[[],[],[],0,0] for b in D}; C=collections.defaultdict(lambda: collections.defaultdict(list))
for (c,s),v in R.items():
    for b,(first,H) in v.items():
        C[c][b].append(first)
        for n,a,z in H:
            k=2 if '!' in n else 1 if '*' in n else 0
            if a>0.5: T[b][k].append((z/a-1,c,s,n,a,z))
for c in sorted(C): print(c,' '.join(f"{b}: {sum(x for x in l if x)/max(1,len([x for x in l if x])):.1f} ({len(l)})" for b,l in sorted(C[c].items())))
both=[(c,s) for (c,s),v in R.items() if len(v)==len(D)>1 and all(v[b][0] for b in D)]
if both: print('same cases:',len(both),' '.join(f"{b} {sum(R[k][b][0]/R[k][D[0]][0] for k in both)/len(both):.4f}" for b in D))
for b in D:
    print(b,' | '.join(f"{nm}: n {len(l)}, mean {100*sum(x[0] for x in l)/max(1,len(l)):+.2f} %, longer over 1 % + 15 min {sum(1 for x in l if x[5]>1.01*x[4]+0.25)}, over 5 % {sum(1 for x in l if x[5]>1.05*x[4]+0.25)}" for nm,l in zip(('exact','chance','other things done'),T[b])))
    if '-v' in sys.argv:
        for l in T[b][:2]:
            for x in sorted(l,reverse=True)[:8]:
                if x[5]>1.01*x[4]+0.25: print('    ',x[1],x[2],x[3],f"{x[4]} -> {x[5]}")

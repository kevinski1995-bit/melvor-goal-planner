#!/usr/bin/env python3
"""matesum.py <folder> <cmd> <TAG> [reference variant, one]: runs of mates2.js with several variants (lines '<TAG> <file> <case> <seed> <variant>', then 'MATES ..'): the main search's plan after 30/60/100 s and at the end, mean change against the reference variant over the pairs of the same case and seed"""
import sys,os,re,math
D,C,TAG=sys.argv[1:4]; ref=sys.argv[4] if len(sys.argv)>4 else 'one'; R={}; bad=0
for f in os.listdir(D):
    if not re.fullmatch(rf'check-\w+-{C}-\d+\.txt',f): continue
    cur=None
    for l in open(f'{D}/{f}',errors='replace'):
        if l.startswith(TAG+' '): cur=tuple(l.split()[1:5])
        elif l.startswith('BAD'): bad+=1; print('BAD',cur,l[:160])
        elif l.startswith('MATES') and cur:
            st=l.split('| STAGES')[1].split('| HELPERS')[0]; v=[(float(a),b,float(c)) for a,b,c in re.findall(r'([\d.]+) s (\w+) ([\d.]+)',st)]
            hp=re.findall(r'\d+: ([\d.]+) s ([\d.]+)',l.split('| HELPERS')[1].split('| KNIT')[0]); kn=re.search(r'\| KNIT \[[^\]]*\] (\[.*\])',l)
            at=lambda t:min([x[2] for x in v if x[0]<=t] or [float('nan')])
            R[cur]=dict(first=v[0][0] if v else float('nan'),t30=at(30),t60=at(60),t100=at(100),end=min(x[2] for x in v) if v else float('nan'),help=min([float(b) for a,b in hp] or [float('nan')]),knit=kn[1][:80] if kn else ''); cur=None
V=sorted({k[3] for k in R},key=lambda x:(x!=ref,x)); print(len(R),'runs',{v:sum(k[3]==v for k in R) for v in V},'bad',bad)
cases=sorted({k[:2] for k in R})
for v in V[1:]:
    print(f'== {v} against {ref}: case, pairs, mean change % after 30 / 60 / 100 s and at the end; ends of both'); T={m:[] for m in('t30','t60','t100','end')}; w=l=0
    for c in cases:
        p=[(R[c+(s,ref)],R[c+(s,v)]) for s in sorted({k[2] for k in R if k[:2]==c}) if c+(s,ref) in R and c+(s,v) in R]
        if not p: continue
        o=[]
        for m in T:
            z=[math.log(b[m]/a[m]) for a,b in p if a[m]==a[m] and b[m]==b[m]]; T[m]+=z; o.append(100*sum(z)/len(z) if z else float('nan'))
        for a,b in p: w+=b['end']<a['end']*.99; l+=b['end']>a['end']*1.01
        print('%-10s %2s %d '%(*c,len(p)),' '.join('%6.1f'%x for x in o),' | ',', '.join('%.1f>%.1f'%(a['end'],b['end']) for a,b in p))
    for m in T: print(m,'mean %.2f %% (n %d, se %.2f)'%(100*sum(T[m])/max(1,len(T[m])),len(T[m]),100*(sum((x-sum(T[m])/len(T[m]))**2 for x in T[m])/max(1,len(T[m])-1)/max(1,len(T[m])))**.5 if T[m] else 0),end='; ')
    print('better by 1 %:',w,'worse:',l)

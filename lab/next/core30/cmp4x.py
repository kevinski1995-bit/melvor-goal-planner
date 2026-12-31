# STAGES of comparison runs (tags "CMP45 <case> <only> <seed> <dist>"): hours at the first plan, 30, 60, 90 s, by dist
import sys,re,glob,collections
D,pat,tag=sys.argv[1:4]
R=collections.defaultdict(lambda: collections.defaultdict(list)); cur=None
for f in sorted(glob.glob(f'{D}/{pat}*.txt')):
    for l in open(f,errors='replace'):
        if l.startswith(tag+' '): cur=l.split()[1:]; continue
        if l.startswith('STAGES') and cur:
            z=[(float(a),float(b)) for a,b in re.findall(r'([\d.]+) s \w+ ([\d.]+)',l)]
            if not z: continue
            at=lambda s:next((h for t,h in reversed(z) if t<=s),None)
            R[(cur[0],cur[1])][cur[3]].append((z[0][0],z[0][1],at(30),at(60),at(90),z[-1][1])); cur=None
def m(l): l=[x for x in l if x is not None]; return sum(l)/len(l) if l else float('nan')
def med(l): l=sorted(x for x in l if x is not None); return l[len(l)//2] if l else float('nan')
ds=sorted({d for v in R.values() for d in v})
tot=collections.defaultdict(list)
for c in sorted(R,key=lambda c:(c[0],int(c[1]))):
    v=R[c]; print(' '.join(c),'|',' | '.join(f"{d}: n {len(v[d])} first {m([x[0] for x in v[d]]):.1f} s {m([x[1] for x in v[d]]):.1f} h, 30 s {m([x[2] for x in v[d]]):.1f}, 60 s {m([x[3] for x in v[d]]):.1f}, 90 s {m([x[4] for x in v[d]]):.1f}, end {m([x[5] for x in v[d]]):.1f}" for d in ds if v[d]))
    if all(v[d] for d in ds) and len(ds)>1:
        a,b=ds[0],ds[-1]
        for j,n in ((2,'30 s'),(3,'60 s'),(4,'90 s'),(5,'end')): tot[n].append(m([x[j] for x in v[b]])/m([x[j] for x in v[a]])-1)
for n,l in tot.items():
    l=[x for x in l if x==x]
    print(n,'cases',len(l),f'mean change {100*m(l):+.2f} %','better',sum(x<-0.002 for x in l),'worse',sum(x>0.002 for x in l))

"""found.py <folder> <file part A> <file part B>: sums of the checks FOUND (logic.js) of the games both lists have"""
import sys,os,re,json,collections
F=sys.argv[1]
def rd(p):
    R={}
    for f in sorted(os.listdir(F)):
        if not f.startswith(p): continue
        name=None
        for l in open(f'{F}/{f}',errors='replace'):
            if l.startswith('HOP'): name=' '.join(l.split()[1:4])
            m=re.match(r'FOUND in (\d+) steps: (\[.*\])',l)
            if m and name:
                try: R[name]=(int(m.group(1)),dict(json.loads(m.group(2))))
                except Exception: pass
    return R
a,b=rd(sys.argv[2]),rd(sys.argv[3]); K=[k for k in a if k in b]; print(len(a),len(b),'both',len(K)); A=collections.Counter(); B=collections.Counter()
for k in K:
    A['steps']+=a[k][0]; B['steps']+=b[k][0]
    for n,v in a[k][1].items(): A[n]+=v
    for n,v in b[k][1].items(): B[n]+=v
for n in sorted(set(A)|set(B),key=lambda n:-B[n]): print(f'{n:32s} {A[n]:6d} {B[n]:6d}')

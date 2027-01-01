# second.py <old firsts> <old tag> <new firsts> <new tag> [limit]: plans of the old table that fit another bank better than every plan of the new one with the same goals (after the questions of 150)
import json,sys,glob,collections
def load(f):
    o=[]
    for i,m in enumerate(json.load(open(f))['mixes']):
        q=m['for'] if not isinstance(m['for'],str) else json.loads(m['for']); g=m['genes'] if isinstance(m['genes'],str) else json.dumps(m['genes'])
        o.append((i,frozenset((a,b) for a,b in q),m['secs']/3600,g))
    return o
def res(t):
    R=collections.defaultdict(dict)
    for f in glob.glob(f'/tmp/hp29/cf/{t}_*.txt'):
        for l in open(f):
            w=l.split()
            try: R[int(w[1])][w[2]]=float(w[4])
            except Exception: R[int(w[1])][w[2]]=None
    return R
O,N=load(sys.argv[1]),load(sys.argv[3]); ro,rn=res(sys.argv[2]),res(sys.argv[4]); lim=float(sys.argv[5]) if len(sys.argv)>5 else 1.5
X=json.load(open('/tmp/m17/dist_669/tables.json'))['xpt']; L=lambda b: X.index(b)+1 if b in X else b
name=lambda k:'+'.join(a.split(':')[-1][:8]+str(L(b)) for a,b in sorted(k))
def covers(a,b): # plan goals a cover goals b
    d=dict(a); return all(d.get(s,0)>=q or any(x.startswith('all:') and x[4:].isdigit() and X[int(x[4:])-1]>=q and s.startswith('skill:') for x in d) for s,q in b)
out=[]
for i,k,h,g in O:
    if i not in ro: continue
    same=[z for z in N if covers(z[1],k) and z[0] in rn]
    if not same: print('no plan now for',i,name(k),round(h,1),ro[i]); continue
    for s,v in ro[i].items():
        if v is None: continue
        b=min((rn[z[0]].get(s) or 1e9,z[0],z[2]) for z in same)
        if v<b[0]*(1-lim/100): out.append((round((v/b[0]-1)*100,1),i,name(k),s,v,b[0],'own',round(h,1),round(b[2],1),'new',b[1]))
out.sort(); print(len(out),'of',len(O))
for z in out[:60]: print(*z)

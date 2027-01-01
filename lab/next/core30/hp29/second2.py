# second2.py <old firsts> <old tag> <new firsts> <new tag> [limit]: like second.py, but a plan of the new table also counts for what it reaches on the way (at), its time there scaled by how much longer it gets on that bank
import json,sys,glob,collections
def load(f):
    o=[]
    for i,m in enumerate(json.load(open(f))['mixes']):
        q=m['for'] if not isinstance(m['for'],str) else json.loads(m['for']); o.append((i,[(a,b) for a,b in q],m['secs']/3600,m.get('at')))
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
X=json.load(open('/tmp/m17/dist_669/tables.json'))['xpt']; L=lambda b: X.index(b)+1 if b in X else b; SK=None
name=lambda k:'+'.join(a.split(':')[-1][:8]+str(L(b)) for a,b in sorted(k))
def when(at,s,q):
    a=at.get(s)
    if not a: return None
    b=a[0]; t=0
    if q<=b: return 0
    for n in range(1,len(a),3):
        z=X[a[n]-1]; u=a[n+2]/60
        if z>=0.999*q: return t+(u-t)*max(0,(q-b)/(z-b)) if z>b else u
        b=z; t=u
    return None
def time(z,k):
    if any(a.startswith('all:') for a,b in k):
        L_=max(int(a[4:]) for a,b in k if a.startswith('all:')) if all(a[4:].isdigit() for a,b in k if a.startswith('all:')) else None
        return z[2] if L_ and any(a.startswith('all:') and a[4:].isdigit() and int(a[4:])==L_ for a,b in z[1]) else None
    if not z[3]: return None
    w=[when(z[3],a.split(':')[-1],b) for a,b in k]; return None if any(x is None for x in w) else max(w)
out=[]
for i,k,h,_ in O:
    if i not in ro: continue
    c=[(time(z,k),z) for z in N if z[0] in rn]; c=[(t,z) for t,z in c if t is not None]
    for s,v in ro[i].items():
        if v is None: continue
        b=min(((t*(rn[z[0]].get(s) or 1e9)/z[2],z[0],t) for t,z in c),default=(1e9,-1,0))
        if v<b[0]*(1-lim/100) and v<b[0]-0.3: out.append((round((v/b[0]-1)*100,1),i,name(k),s,v,round(b[0],2),'own',round(h,1),round(b[2],1),'new',b[1]))
out.sort(); print(len(out),'of',len(O))
for z in out[:70]: print(*z)

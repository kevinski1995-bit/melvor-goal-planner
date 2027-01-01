# mksel.py <firsts in> [cand.list] [at folder]: which of the candidate plans are worth a place among the stored ones (147): those that are clearly shorter than the best way to join the others
import json,sys,os,re,math
F=json.load(open(sys.argv[1])); CL=sys.argv[2] if len(sys.argv)>2 else '/tmp/hp29/cand.list'; AT=sys.argv[3] if len(sys.argv)>3 else '/tmp/hp29/at'; X=json.load(open('/tmp/m17/dist_669/tables.json'))['xpt']; XP=lambda L:X[L-1]; MIN=float(os.environ.get('MIN','0.03'))
pw=lambda x: max(0,x)**0.7
class E: pass
BASE={k.split(':')[1]:v for k,v in (lambda z: z.get('state',z))(json.load(open('/tmp/m17/ev/real29b_fk.json')))['xp'].items()}
def load(name,f):
    a=f'{AT}/{name}.json'
    if not os.path.exists(a): return None
    d=json.load(open(f)); e=E(); e.name=name; e.file=f; e.secs=d['plan']['seconds']; e.at=json.load(open(a))['at']; e.T=json.load(open(a))['T']; e.secs=max(e.secs,e.T); e.fr={}; e.all=None; e.size=len(json.dumps(d['plan']['genes'],separators=(',',':'))); e.goals=d['goals']
    e.late=any(e.at.get(k,[0])[0]>1.5*v+2000 for k,v in BASE.items())
    for g in d['goals']:
        if g['t']=='level': e.fr[g['skill'].split(':')[1]]=XP(g['level'])
        elif g['t']=='all': e.all=g['level']
        else: return None
    return e
disc=lambda n: 0.96**min(n,4)*0.99**max(0,n-4)      # what n further plans behind the first one save
def reach(e,s,q,sure=False):      # sure: only what the plan really reaches (a plan for Herblore 85 was taken for one that reaches 90 after 172 h, and the plan for 90 went: 177 -> 195 h)
    a=e.at.get(s); x0=a[0] if a else 0
    if a and q>x0:
        b=x0; t=0
        for n in range(1,len(a),3):
            z=XP(a[n]); u=60*a[n+2]
            if z>=0.999*q: return t+(u-t)*max(0,(q-b)/(z-b)) if z>b else u
            b=z; t=u
    if not sure and s in e.fr and e.fr[s]>0.6*q: return 1.05*e.secs*min(4,max(0.05,(pw(q)-pw(x0))/max(1,pw(e.fr[s])-pw(min(x0,0.9*e.fr[s])))))
    return None
def cost(goals,P,skip=None,cap=1e99,sure=False):      # goals: [(skill, experience)]; returns (seconds, [names])
    N=len(goals); o=[]
    for e in P:
        if e is skip or e.late: continue      # (151: a plan that begins further on than the others lacks the way up to there)
        c=[]
        for i,(s,q) in enumerate(goals):
            r=reach(e,s,q,sure)
            if r is not None: c.append((r,i))
        c.sort(); m=0
        for n,(t,i) in enumerate(c):
            m|=1<<i
            if n+1<len(c) and c[n+1][0]<1.001*t: continue
            o.append((max(60,t),m,e))
    o.sort(key=lambda z:z[0]); K=[]; one=[1e99]*N; by=[[] for _ in range(N)]
    for z in o:
        if any((y[1]&z[1])==z[1] for y in K): continue
        K.append(z)
        for i in range(N):
            if z[1]>>i&1: one[i]=min(one[i],z[0]); by[i].append(z)
    if any(t>1e98 for t in one): return None
    best=[cap,None]; nodes=[0]
    for b in by: b.sort(key=lambda z: z[0]-sum(one[j] for j in range(N) if z[1]>>j&1))
    def go(left,parts,secs):
        nodes[0]+=1
        if nodes[0]>20000: return
        if not left:
            t=secs*disc(len(parts)-1)
            if t<best[0]: best[0]=t; best[1]=[p[2].name for p in parts]
            return
        i=max((j for j in range(N) if left>>j&1),key=lambda j:one[j])
        if (secs+one[i])*disc(len(parts))>=best[0]: return
        for z in by[i]: go(left&~z[1],parts+[z],secs+z[0])
    go((1<<N)-1,[],0); return best
if __name__=='__main__':
    C=[]
    for l in open(CL):
        n,f,k=l.split(); e=load(n,f)
        if e: C.append(e)
    old=[e for e in C if re.match(r'e\d+$',e.name)]; new=[e for e in C if not re.match(r'e\d+$',e.name)]; print('stored',len(old),'candidates',len(new))
    P=list(old); H=3600
    def need(e): return [(s,q) for s,q in e.fr.items()] if not e.all else [(s,XP(e.all)) for s in e.at]
    add=[]; 
    while True:
        best=None
        for e in new:
            if e in add: continue
            c=getattr(e,'c',None)
            if c is None or getattr(e,'n',-1)!=len(add):
                if c is not None and getattr(e,'g',1)<MIN: continue      # (it only gets less)
                r=cost(need(e),P); e.c=r[0] if r else 1e99; e.n=len(add); e.g=1-e.secs/e.c if r else 1; e.w=r[1] if r else None
            if e.g>=MIN and (best is None or e.g*e.secs>best.g*best.secs): best=e
        if best is None: break
        add.append(best); P.append(best); print('+ %-12s %-34s %7.1f h against %7.1f h (%s) %4.1f %% %d kB'%(best.name,'+'.join(s[:4] for s in best.fr)[:34],best.secs/H,best.c/H,'+'.join(best.w or [])[:40],100*best.g,best.size/1000))
        if len(add)>=int(os.environ.get('MOST','120')): break
    print(len(add),'added',sum(e.size for e in add)/1e6,'MB'); gone=[]
    for e in sorted(P,key=lambda e:-e.secs):
        if e.all: continue
        r=cost(need(e),P,skip=e,sure=True)
        if r and r[0]<=float(os.environ.get("DROP","1.0"))*e.secs and len(r[1] or [0,0])==1: P.remove(e); gone.append(e.name)
    print('needless now',len(gone),' '.join(gone)[:600]); json.dump([[e.name,e.file] for e in P],open(os.environ.get('SEL','/tmp/hp29/sel.json'),'w'))

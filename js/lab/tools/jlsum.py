# jlsum.py <local:LETTER | folder:tag-cmd:dist> ...: re-plannings of cases that got longer (jt9, ev/jtlist.sh): hours before, first plan, after 5, 10, 20, 40 s and at the end, for each build; ratio to the first build given
import json,glob,re,sys,math
W=json.load(open('/tmp/m17/jt9.was')); R={}
def line(l):
    m=re.match(r'seed (\d+) (.*?) \|',l)
    if not m: return None
    ev=[(float(a),b,float(c)) for a,b,c in re.findall(r'([\d.]+) s (first|better|done) ([\d.]+)',m.group(2))]
    return int(m.group(1)),ev
def at(ev,t):
    b=None
    for s,k,h in ev:
        if s<=t: b=h
    return b
names=[]
for a in sys.argv[1:]:
    p=a.split(':'); got={}
    if p[0]=='local':
        for f in glob.glob(f'/tmp/m17/ev/jl_{p[1]}_check*.log'):
            c=re.sub(r'.*/jl_[^_]+_(check.*)\.log',r'\1',f)
            for l in open(f,errors='ignore'):
                z=line(l)
                if z: got[c,z[0]]=z[1]
    else:
        for f in glob.glob(f'/tmp/m17/{p[0]}/check-{p[1]}-*.txt'):
            c=None
            for l in open(f,errors='ignore'):
                m=re.search(r'CASE (\S+) (\S+)',l)
                if m: c=m.group(1) if m.group(2)==p[2] else None
                z=line(l)
                if z and c: got[c,z[0]]=z[1]
    R[a]=got; names.append(a)
K=sorted(set.intersection(*[set(k for k in R[n]) for n in names]),key=lambda k:(W.get(k[0],0),k[1])) if len({s for n in names for _,s in R[n]})<9 else []
T=[5,10,20,40,1e9]; S={n:[[] for _ in T] for n in names}; F={n:[] for n in names}
for k in K:
    w=W.get(k[0],0)/3600; o=[f"{k[0].replace('check-pol17-5-','')} s{k[1]} was {w:.2f}"]
    for n in names:
        ev=R[n][k]; o.append(f"{ev[0][2]:.2f} ({ev[0][0]} s) "+' '.join('-' if at(ev,t) is None else f'{at(ev,t):.2f}' for t in T)); F[n].append((ev[0][0],ev[0][2]/w if w else 0))
        for i,t in enumerate(T):
            h=at(ev,t); S[n][i].append(math.log(h/w) if h and w else None)
    print(' | '.join(o))
for n in names:
    f=sorted(x[0] for x in F[n]); g=sorted(x[1] for x in F[n])
    if not f: continue
    print(n,'cases',len(K),'first after median %.1f s, 90 %% %.1f; first/was median %.3f mean %.3f 90 %% %.3f'%(f[len(f)//2],f[int(.9*len(f))],g[len(g)//2],sum(g)/len(g),g[int(.9*len(g))]),'; mean ln(h/was) at 5/10/20/40/end:',' '.join('%.3f (%d)'%(sum(x for x in v if x is not None)/max(1,sum(x is not None for x in v)),sum(x is not None for x in v)) for v in S[n]))
b=names[0]
for n in names[1:]:
    out=[]
    for i,t in enumerate(T):
        d=[y-x for x,y in zip(S[b][i],S[n][i]) if x is not None and y is not None]; d.sort()
        if d: out.append('%+.2f %% (median %+.2f, better %d worse %d)'%(100*(math.exp(sum(d)/len(d))-1),100*d[len(d)//2],sum(x<-.01 for x in d),sum(x>.01 for x in d)))
    print(n,'against',b,'at 5/10/20/40/end:',' | '.join(out))

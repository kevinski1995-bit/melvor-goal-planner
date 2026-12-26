# fitsum.py <files..>: FIT lines of fits.js (SUBS=1): with which of the goals' plans the first plan of several goals should begin
import re,sys,glob,math,collections
R=[]
for a in sys.argv[1:]:
    for f in glob.glob(a):
        for l in open(f,errors='ignore'):
            m=re.match(r'FIT g(\d+) lists (\d+) fail (\d+) \| (.*) \| first ([\d.]+) s ([\d.]+) h \| (.*)',l)
            if not m: continue
            p=m[4].split(' | '); d=re.match(r'duel (\d+) (.*) ([\d,]+)$',p[0])
            if not d: continue
            o=d[2].split(' '); T={}; S={}
            for x in p[1:]:
                z=re.match(r'(\d+)=(\S+): (>?)(NO|[\d.]+)(.*?) ?([\d.]+)s$',x)
                if z and z[4]!='NO': T[int(z[1])]=(float(z[4]),z[3]=='>'); S[int(z[1])]=float(z[6])
            n=len(d[3].split(',')); R.append((int(m[1]),n,o,T,S,d[3],m[7],float(m[5])))
print(len(R),'games')
def kind(c,n):
    k=len(c.replace('L','')); return 'all' if k==n else 'one' if k==1 else 'less%d'%(n-k) if k>2 or n-k==1 else 'two'
N=[]; W=collections.Counter(); G=collections.defaultdict(list); tot=[]; add={k:[] for k in ('singles','pairs','both','big1','big2')}
for g,n,o,T,S,h,name,first in R:
    base=min([T[i][0] for i in range(6) if i in T and not T[i][1]] or [None])
    if base is None: N.append((g,n,min([t[0] for t in T.values() if not t[1]] or [0]),h,name)); continue
    if base<=0: continue
    ex={i:t[0] for i,t in T.items() if i>=0 and not t[1]}
    hl=[int(x) for x in h.split(',')]; low=sum(1 for c in o if 'L' in c)
    sing={i:t for i,t in ex.items() if i>5 and len(o[i])==1}; pair={i:t for i,t in ex.items() if i>5 and len(o[i])==2}
    b=min(ex.values()); w=min(ex,key=ex.get); W[kind(o[w],n)]+=1
    f=lambda d: math.log(min([base]+list(d.values()))/base)
    big=sorted(range(n),key=lambda j:-hl[j]); b1={i:t for i,t in ex.items() if o[i]==str(big[0])}; b2={i:t for i,t in ex.items() if len(o[i])==2 and set(o[i])==set(map(str,big[:2]))}
    add['singles'].append(f(sing)); add['pairs'].append(f(pair)); add['both'].append(f({**sing,**pair})); add['big1'].append(f(b1)); add['big2'].append(f({**b1,**b2}))
    tot.append((math.log(b/base),g,n,o[w],base,b,h,name))
for k,v in add.items():
    if v: print('%-8s mean %+.2f %%, better by >1 %%: %d, >5 %%: %d of %d'%(k,100*sum(v)/len(v),sum(x<-.01 for x in v),sum(x<-.05 for x in v),len(v)))
print('the best list was:',dict(W))
for n in (2,3,5):
    v=[math.log(min([t[0] for i,t in T.items() if not t[1]])/min([t[0] for i,t in T.items() if i<6 and not t[1]] or [1e9])) for g,m,o,T,S,h,name,first in R if m==n and any(i<6 and not t[1] for i,t in T.items()) and min(t[0] for t in T.values())>0]
    if v: print(n,'goals:',len(v),'mean %+.2f %%'%(100*sum(v)/len(v)))
tot.sort()
for d,g,n,c,a,b,h,name in tot[:14]: print('%+.1f %% g%d best %s  %.1f -> %.1f | %s | %s'%(100*d,g,c,a,b,h,name[:120]))

print('no usual list was ready in time:',len(N))
for z in N: print('  g%d goals %d best other %.1f h | %s | %s'%(z[0],z[1],z[2],z[3],z[4][:130]))

# python3 tunesum.py <folder> <tag-cmd,..> [10|20|40|end] [lines]: which settings of the search (tune.js) make plans shorter. Regression of log(hours) within each game on all settings at once
import sys,re,glob,math,subprocess
import numpy as np
F,cmds=sys.argv[1],sys.argv[2].split(','); at={'10':0,'20':1,'40':2,'end':3}[sys.argv[3] if len(sys.argv)>3 else '40']; top=int(sys.argv[4]) if len(sys.argv)>4 else 40
K=open('/tmp/m17/tune.keys').read().split(); R=[]; bad=0
for c in cmds:
    for f in (glob.glob(f'{F}/check-{c}-*.txt') if '/' not in c else [c]):
        for l in open(f,errors='replace'):
            if not l.startswith('TUNE '): continue
            p=[x.strip() for x in l.split(' | ')]; a=p[0].split()
            if len(p)<4 or a[4+at]=='-': bad+=1; continue
            v=[{'-':-1,'0':0,'+':1}[x] for x in p[2]]
            if len(v)!=len(K): bad+=1; continue
            R.append((a[1],int(a[3]),float(a[4+at]),int(p[1]),v,float(a[8]) if len(a)>8 else 0))
G={}
for r in R: G.setdefault(r[0],[]).append(r)
G={g:l for g,l in G.items() if len(l)>=3}; n=sum(len(l) for l in G.values()); print(len(R),'runs,',bad,'without a plan at that time,',len(G),'games,',n,'used')
if n<150: sys.exit()
mk=max(r[1] for r in R)+1; X=[]; y=[]; w=[]
for g,l in G.items():
    m=np.mean([math.log(r[2]) for r in l]); V=np.array([r[4]+[1.0*(r[1]==k) for k in range(1,mk)] for r in l],float); V-=V.mean(0)
    for r,x in zip(l,V): X.append(x); y.append(math.log(r[2])-m)
X=np.array(X); y=np.array(y)
# robust: large outliers count less
b=None; W=np.ones(len(y))
for it in range(12):
    A=(X*W[:,None]).T@X+1e-6*np.eye(X.shape[1]); b=np.linalg.solve(A,(X*W[:,None]).T@y); e=y-X@b; s=1.4826*np.median(np.abs(e))+1e-9; W=1/(1+(e/(3*s))**2) if not (len(sys.argv)>5 and sys.argv[5]=='ols') else W
df=n-len(G)-X.shape[1]; s2=(W*e*e).sum()/W.sum()*n/max(1,df); se=np.sqrt(np.diag(np.linalg.inv(A))*s2)
print('spread of a run %.2f %% (robust %.2f), after the settings %.2f %%'%(100*np.std(y),100*1.4826*np.median(np.abs(y)),100*np.std(e)))
o=sorted(range(len(K)),key=lambda i:-abs(b[i]/se[i]))
for i in o[:top]: print('%-11s %+.3f %% per step up (%.1f sigma)'%(K[i],100*b[i],b[i]/se[i]))
print('sum of all |effects| over 2 sigma: %.2f %%'%(100*sum(abs(b[i]) for i in range(len(K)) if abs(b[i]/se[i])>2)))

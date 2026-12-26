import glob,re,sys,statistics as S
R=[]
for f in glob.glob(sys.argv[1]+'/check-'+sys.argv[2]+'-*.txt'):
    for l in open(f,errors='ignore'):
        if l.startswith('GAP'):
            m=re.match(r'GAP ([\d.]+) ([\d.]+) ([\d.]+) % \| (\S+) (.*?) \| (.*?) \| (.*)',l); a,b,c=map(float,m.groups()[:3]); R.append((a,b,c,m[4],m[5],m[6],l))
n=len(R); q=lambda l,p: sorted(l)[min(len(l)-1,int(p*len(l)))]
A=[x for r in R for x in r[:2]]; B=[min(r[0],r[1]) for r in R]; C=[r[2] for r in R]
for nm,l in (('one quick',A),('better of two',B),('long',C)): print(nm,len(l),'mean %.2f median %.2f 75%% %.2f 90%% %.2f 97%% %.2f max %.1f'%(S.mean(l),S.median(l),q(l,.75),q(l,.9),q(l,.97),max(l)))
kinds={}
for r in R:
    k=set(re.findall(r'\b(pool|mastery|own|all|GP|[1-9]\d*x)\b',r[5])); 
    for z in (k or {'other'}): kinds.setdefault(re.sub(r'\d+x','dungeon',z),[]).extend(r[:2])
for k,l in sorted(kinds.items(),key=lambda z:-S.mean(z[1])): print('  with',k,len(l)//2,'mean %.2f median %.2f 90%% %.2f'%(S.mean(l),S.median(l),q(l,.9)))
g={}
for r in R: g.setdefault(len(r[5].split(' + ')),[]).extend(r[:2])
for k in sorted(g): print('  goals',k,len(g[k])//2,'mean %.2f median %.2f 90%% %.2f'%(S.mean(g[k]),S.median(g[k]),q(g[k],.9)))

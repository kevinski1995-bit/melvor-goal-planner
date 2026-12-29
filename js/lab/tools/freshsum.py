# freshsum.py <folder> <tag-cmd> [lines]: roam_g.js with FRESH: the search with the running plan (A), one without it (B), the running plan with another seed (C), after 10, 20, 40 s and at the end
import glob,re,sys,statistics as S
R=[]
for f in glob.glob(f'{sys.argv[1]}/check-{sys.argv[2]}-*.txt'):
    for l in open(f,errors='ignore'):
        if not l.startswith('FRESH'): continue
        p=l.strip().split(' | '); g=p[0].split()[1]; was=float(p[1]); r=[]
        for x in p[2:5]:
            v=x.split(); r.append(None if v[0]=='none' else [float(y) if y!='-' else None for y in v[:4]]+[float(v[4]),int(v[5])])
        R.append((g,was,*r,p[5],p[6]))
print(len(R),'states')
q=lambda l,p: sorted(l)[min(len(l)-1,int(p*len(l)))]
def show(name,l):
    if l: print(f'{name}: n {len(l)} mean {100*S.mean(l):+.2f} % median {100*S.median(l):+.2f} % better>1% {sum(x<-0.01 for x in l)} >3% {sum(x<-0.03 for x in l)} >10% {sum(x<-0.1 for x in l)} worse>1% {sum(x>0.01 for x in l)}')
for t,i in (('10 s',0),('20 s',1),('40 s',2),('end',3)):
    ok=[r for r in R if r[2] and r[3] and r[4] and r[2][i] and r[4][i] and r[1]>0.2 and r[2][3]>0]
    print('--',t); show('fresh B against A',[ (r[3][i] or 1e3*r[2][i])/r[2][i]-1 for r in ok if r[3][i]]); show('best of A and B against A',[min(r[2][i],r[3][i] or 1e9)/r[2][i]-1 for r in ok]); show('best of A and C against A',[min(r[2][i],r[4][i])/r[2][i]-1 for r in ok])
for kind in ('*','!'):
    ok=[r for r in R if r[2] and r[3] and r[4] and r[2][3] and r[3][3] and r[1]>0.2 and (kind in r[5].split(' step')[0])]; show(f'with "{kind}": best of A and B against A at the end',[min(r[2][3],r[3][3])/r[2][3]-1 for r in ok])
ok=[r for r in R if r[2] and r[3] and r[4] and r[2][3] and r[3][3] and r[1]>0.2]
for a,b in ((0,30),(30,100),(100,200),(200,300),(300,2000)): show(f'{a}-{b} steps, best of A and B against A',[min(r[2][3],r[3][3])/r[2][3]-1 for r in ok if a<=r[2][5]<b])
for r in sorted(ok,key=lambda r:r[3][3]/r[2][3])[:int(sys.argv[3]) if len(sys.argv)>3 else 8]: print(f'{100*(r[3][3]/r[2][3]-1):+.1f} %',r[0],'was',r[1],'A',r[2],'B',r[3],'C',r[4],r[5][:50],'|',r[6][:90])

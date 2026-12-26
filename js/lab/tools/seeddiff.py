# seeddiff.py <folder> <tag-cmd> [ratio] [lines]: games of quick*.js whose two seeds end up far apart, and the slow first plans
import sys,glob,re
R={}
for f in glob.glob(f'{sys.argv[1]}/check-{sys.argv[2]}-*.txt'):
    b=re.search(r'-(\d+)\.txt$',f)[1]; o=0
    for l in open(f,errors='replace'):
        if not l.startswith('QUICK'): continue
        p=l.split('|'); q=p[0].split(); g,s=q[1],q[2]; 
        try: h=[None if x=='-' else float(x) for x in q[3:9]]
        except ValueError: continue
        R.setdefault((g,b),{})[s]=(h,' | '.join(x.strip() for x in p[1:])[:170])
D=[]; F=[]
for k,z in R.items():
    e=[v[0][3] for v in z.values() if v[0][3]]; 
    if len(e)==2: D.append((max(e)/min(e),k[0],min(e),max(e),list(z.values())[0][1]))
    for s,v in z.items(): F.append((v[0][4] or 999,k[0],s,v[0][3],v[1]))
r=float(sys.argv[3]) if len(sys.argv)>3 else 1.1; n=int(sys.argv[4]) if len(sys.argv)>4 else 14
print(len(D),'games with both seeds,',sum(x[0]>1.05 for x in D),'over 5 % apart,',sum(x[0]>1.1 for x in D),'over 10 %')
for x in sorted(D,reverse=True)[:n]: 
    if x[0]>r: print('%.2f %s %.2f %.2f %s'%x)
f=sorted(x[0] for x in F); print('first plan: median %.1f s, 90 %% %.1f, most %.1f'%(f[len(f)//2],f[int(.9*len(f))],f[-1]))
for x in sorted(F,reverse=True)[:5]: print('first after %.1f s %s/%s %s h %s'%x)

"""cocmp.py <dist A> <dist B>: cuts of the same plans with two cores: mean, and where they differ by more than 1 %"""
import sys,glob,re,os
A,B=sys.argv[1:3]; D='/tmp/hp28/co/'; tot=[]; 
def rd(f):
    r={}
    for l in open(f,errors='replace'):
        m=re.match(r'K (\d+) rest ([\d.]+) .*? mended ([\d.]+) .* (?:ok|ALONE)\s*([\d.]*)',l); n=re.match(r'K (\d+) no plan',l)
        if n: r[int(n.group(1))]=(None,None,None)
        elif m: r[int(m.group(1))]=(float(m.group(2)),float(m.group(3)),min(float(m.group(3)),float((re.search(r'shed ([\d.]+)',l) or m).group(1) if 'shed' in l else m.group(3))))
    return r
for f in sorted(glob.glob(D+'*_'+A+'.txt')):
    n=os.path.basename(f)[:-len('_'+A+'.txt')]; g=D+n+'_'+B+'.txt'
    if not os.path.exists(g): continue
    a,b=rd(f),rd(g); K=[k for k in a if k in b]; d=[]
    for k in K:
        if a[k][0] is None or b[k][0] is None: print(n,'K',k,'no plan',a[k][0] is None,b[k][0] is None); continue
        d.append((a[k],b[k],k))
    if not d: continue
    ma=sum(x[0][1]/x[0][0]-1 for x in d)/len(d)*100; mb=sum(x[1][1]/x[1][0]-1 for x in d)/len(d)*100; ea=sum(x[0][2]/x[0][0]-1 for x in d)/len(d)*100; eb=sum(x[1][2]/x[1][0]-1 for x in d)/len(d)*100; tot.append((ma,mb,ea,eb))
    print(f'{n:22s} {len(d):3d} cuts mended {ma:+.2f} -> {mb:+.2f} %  end {ea:+.2f} -> {eb:+.2f} %', ' '.join(f'K{x[2]} {x[0][1]:.1f}>{x[1][1]:.1f}' for x in d if abs(x[1][1]/x[0][1]-1)>0.01)[:160])
if tot: print('ALL',len(tot),'plans',' '.join(f'{sum(t[i] for t in tot)/len(tot):+.3f}' for i in range(4)))

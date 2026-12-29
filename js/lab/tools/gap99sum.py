# gap99sum.py <folder> <tag-cmd>: several skills to one level: how far the quick search (two seeds) and the long one after some time are from the best known, by the length of the plan
import sys,glob,re,statistics as S
R=[]
for f in glob.glob(f'{sys.argv[1]}/check-{sys.argv[2]}-*.txt'):
    for l in open(f,errors='replace'):
        if not l.startswith('GAP'): continue
        p=[x.strip() for x in l.split('|')]; h=[float(x.split(' h ')[0]) for x in p[3:6]]; n=[int(x.split(' h ')[1]) for x in p[3:6]]; best=min(h); q=re.findall(r'(\d+) s ([\d.]+) ([\d.]+)',p[6]); a={int(t):[float(x),float(y)] for t,x,y in q}; b={int(t):float(x) for t,x in re.findall(r'(\d+) s ([\d.]+)',p[7])}
        first=[float(x) for x in re.findall(r'([\d.]+) s',p[8])]; k=len(p[2].split(' + ')); R.append((k,best,n,h,a,b,first,p[1],p[2]))
pc=lambda x,b: 100*(x/b-1)
def show(name,r):
    if not r: return
    o=[f'{name}: {len(r)} cases']
    for t in (10,20,40): v=[pc(x,z[1]) for z in r for x in z[4].get(t,[])]; o.append(f'{t} s {S.median(v):.1f}/{S.mean(v):.1f}') if v else None
    v=[pc(x,z[1]) for z in r for x in z[3][:2]]; o.append(f'100 s {S.median(v):.1f}/{S.mean(v):.1f} (over 5 %: {sum(x>5 for x in v)} of {len(v)})')
    for t in (20,60,120,240): v=[pc(z[5][t],z[1]) for z in r if t in z[5]]; o.append(f'long {t} s {S.median(v):.1f}/{S.mean(v):.1f}') if v else None
    v=[x for z in r for x in z[6]]; o.append(f'first plan {S.median(v):.1f}, most {max(v):.1f} s'); print(' | '.join(o))
print('median/mean % over the best known'); show('all',R)
for a,b in ((2,3),(4,6),(7,9),(10,99)): show(f'{a} to {b} skills',[r for r in R if a<=r[0]<=b])
for a,b in ((0,250),(250,350),(350,9999)): show(f'first quick plan of {a} to {b} steps',[r for r in R if a<=r[2][0]<b])
for r in sorted(R,key=lambda r:-pc(max(r[3][:2]),r[1]))[:int(sys.argv[3]) if len(sys.argv)>3 else 6]: print(' %.1f %.1f %% best %.1f h'%(pc(r[3][0],r[1]),pc(r[3][1],r[1]),r[1]),r[7],'|',r[8][:120],r[2])

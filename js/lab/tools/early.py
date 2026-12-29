# python3 early.py <folder> <tag-cmd,..>: how much longer than the last plan is what is shown after 10 and 20 s (QUICK lines)
import sys,glob
F=sys.argv[1]; R=[]
for c in sys.argv[2].split(','):
    for f in glob.glob(f'{F}/check-{c}-*.txt'):
        for l in open(f,errors='replace'):
            if l.startswith('QUICK '):
                a=l.split(' | ')[0].split(); 
                if a[6]!='-': R.append((a[1],[None if x=='-' else float(x)/float(a[6]) for x in a[3:6]],float(a[6]),l.split(' | ')[2][:110],float(a[7])))
n=len(R); print(n,'runs')
for i,s in enumerate((10,20,40)):
    v=[r[1][i] for r in R]; k=[x for x in v if x]; print(s,'s: none %d, over 1.1x %.1f %%, over 1.3x %.1f %%, over 2x %.1f %%, over 5x %.1f %%'%(len(v)-len(k),*(100*sum(x>t for x in k)/len(k) for t in (1.1,1.3,2,5))))
seen=set()
for r in sorted(R,key=lambda r:-(r[1][0] or 0)):
    if r[0] in seen: continue
    seen.add(r[0]); print(r[0],['%.1f'%x if x else '-' for x in r[1]],'%.1f h'%r[2],'first %.1f s'%r[4],r[3])
    if len(seen)>=16: break

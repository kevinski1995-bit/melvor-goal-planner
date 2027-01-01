# frsum.py <folder> [from s] [to s]: what the moves for fights ([FR]) and the jobs of strive ([JB]) bring per second, over all runs
import sys,glob,re,collections
D=sys.argv[1]; a,b=(float(x) for x in (sys.argv[2:4] or (0,1e9))); R=collections.defaultdict(lambda:[0,0.,0.,0,[]]); n=0
for f in glob.glob(D+'/*.txt')+glob.glob(D+'/*.part'):
    n+=1
    for l in open(f,errors='replace'):
        m=re.match(r'\[(FR|JB)\] (\w+) ([\d.]+) ([\d.]+) (-?[\d.]+) (\d+)',l)
        if not m or not a<=float(m[6])<b: continue
        r=R[m[1]+' '+m[2]]; g=float(m[5]); r[0]+=1; r[1]+=float(m[3]); r[2]+=g; r[3]+=g>0.05; r[4].append((g,f.split('/')[-1].split('.')[0],m[6]))
print(n,'runs'); 
for k,r in sorted(R.items(),key=lambda z:-z[1][2]/max(0.3,z[1][1])): print('%-13s %4d calls %6.1f s gain %6.2f %% hits %3d  %.3f %%/s  best %s'%(k,r[0],r[1],r[2],r[3],r[2]/max(0.3,r[1]),' '.join('%s:%.1f@%s'%(x[1],x[0],x[2]) for x in sorted(r[4],reverse=True)[:3] if x[0]>0.3)))

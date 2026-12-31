# notestat.py <log of SLOG=1 GLOG=1> [from s] [to s]: seconds and hours won per move
import sys,re
from collections import defaultdict
f=sys.argv[1]; a=float(sys.argv[2]) if len(sys.argv)>2 else 0; b=float(sys.argv[3]) if len(sys.argv)>3 else 1e9
S=defaultdict(lambda:[0,0.0,0.0,0,0.0])
for l in open(f,errors='ignore'):
    m=re.match(r'\s*NOTE ([\d.]+) (\S+) ([\d.]+) s ([\d.]+) -> ([\d.]+)',l)
    if not m: continue
    t,n,s,x,y=float(m[1]),m[2],float(m[3]),float(m[4]),float(m[5])
    if t<a or t>b: continue
    z=S[n]; z[0]+=1; z[1]+=s; g=max(0,x-y); z[2]+=g; z[3]+=g>0.005; z[4]=max(z[4],g)
tot=sum(z[1] for z in S.values()); won=sum(z[2] for z in S.values())
print(f'{f} {a:.0f}-{b:.0f} s: {tot:.0f} s in moves, {won:.1f} h won')
for n,z in sorted(S.items(),key=lambda q:-q[1][1])[:45]: print(f'  {n:10s} {z[0]:4d} calls {z[1]:6.1f} s  won {z[2]:6.2f} h in {z[3]:3d}  best {z[4]:5.2f}  {z[2]/max(z[1],0.01)*60:6.2f} h/min')

# cntsum.py <files..> [--by]: where the time of the search goes (COUNT lines of preC.js): for the first search and for the background each job's share of the time, its gain in thousandths, gain per 100 s
import sys,re,glob
from collections import defaultdict
fs=[f for a in sys.argv[1:] if not a.startswith('--') for f in glob.glob(a)]
T=[defaultdict(float),defaultdict(float)]; G=[defaultdict(float),defaultdict(float)]; N=[defaultdict(float),defaultdict(float)]; n=[0,0]
seen=defaultdict(int)
for f in fs:
    for l in open(f,errors='replace'):
        if 'COUNT' not in l: continue
        key=f if not l.startswith('CNT') else ' '.join(l.split(' ')[1:5]); ph=min(1,seen[key]); seen[key]+=1; n[ph]+=1
        for m in re.finditer(r'([\w.]+) (-?\d+)x ([\d.]+)s (-?[\d.]+)',l.split('|',1)[1]): T[ph][m[1]]+=float(m[3]); G[ph][m[1]]+=float(m[4]); N[ph][m[1]]+=int(m[2])
for ph in (0,1):
    t=sum(T[ph].values()); g=sum(G[ph].values())
    if not t: continue
    print('first search' if ph==0 else 'background', n[ph],'lines',f'{t:.0f} s, gain {g:.1f} per mille'); 
    for k in sorted(T[ph],key=lambda k:-T[ph][k])[:34]: print(f'  {k:12s} {100*T[ph][k]/t:5.1f} % of the time {100*G[ph][k]/max(1e-9,g):5.1f} % of the gain  {N[ph][k]:5.0f}x  {100*G[ph][k]/max(0.1,T[ph][k]):6.2f} per 100 s')

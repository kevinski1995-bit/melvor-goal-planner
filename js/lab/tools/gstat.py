# gstat.py <log of trace11/12 with GLOG=1> [parts]: gain, seconds and gain per second of every kind of job in grind, by phases of equal seconds
import re,sys
from collections import defaultdict
P=int(sys.argv[2]) if len(sys.argv)>2 else 3; R=[]; t=0
for l in open(sys.argv[1],errors='replace'):
    m=re.match(r'\s+(-\s+)?(\w+) (nothing|([\d.]+) -> ([\d.]+)) ([\d.]+) s',l)
    if not m: continue
    s=float(m[6]); g=0 if m[3]=='nothing' else float(m[4])-float(m[5]); t+=s; R.append((t,m[2],g,s))
T=t; K=defaultdict(lambda:[[0,0,0] for _ in range(P)])
for t,k,g,s in R:
    i=min(P-1,int(P*(t-1e-9)/T)); x=K[k][i]; x[0]+=g; x[1]+=s; x[2]+=1
print('%-9s'%'kind',' | '.join('%5d-%4d s: gain secs h/s n'%(T*i/P,T*(i+1)/P) for i in range(P)))
for k in sorted(K,key=lambda k:-sum(x[0] for x in K[k])): print('%-9s'%k,' | '.join('%8.2f %6.1f %6.3f %3d'%(x[0],x[1],x[0]/max(x[1],.01),x[2]) for x in K[k]))

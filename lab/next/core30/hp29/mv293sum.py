"""mv293sum.py <folder>...: playx293 over many plans: mean gain of each move (after excess), seconds, gain per second, in how many plans it brings 0.3 % or more"""
import sys,glob,re
D={}; n=0
for fo in sys.argv[1:]:
    for f in glob.glob(fo+'/*.txt'):
        t=open(f,errors='ignore').read(); 
        if 'PLAN' not in t: continue
        n+=1
        for m in re.finditer(r'^M (\S+)\s+([\d.]+) ([\d.]+) (-?[\d.]+) % ([\d.]+) s(.*)$',t,re.M): D.setdefault(m.group(1),[]).append((min(0,float(m.group(4))),float(m.group(5)),m.group(6)))
print(n,'plans'); r=[]
for k,l in D.items():
    g=-sum(x[0] for x in l)/len(l); s=sum(x[1] for x in l)/len(l); r.append((g/max(0.05,s),k,g,s,sum(x[0]<=-0.3 for x in l),-min(x[0] for x in l),sum(bool(x[2].strip()) for x in l)))
for q,k,g,s,c,b,e in sorted(r,reverse=True): print('%-9s mean %.3f %% in %.2f s = %.3f %%/s, %d plans by 0.3 %% or more, best %.2f %%%s'%(k,g,s,q,c,b,' ERR %d'%e if e else ''))

"""rndloc.py <folder of fl.sh runs> [cmd] [tag joint]: runs of random lists made here against the cloud's (same seed), the longest single goal and the sum of the singles"""
import sys,re,glob,json,os
D=sys.argv[1]; cmd=sys.argv[2] if len(sys.argv)>2 else '104'; tj=sys.argv[3] if len(sys.argv)>3 else 'rndJ'; L=json.load(open('/tmp/m17/ev/rnd1.names.json')); J={}; S={}
for c,w in ((cmd,tj),('104','rndS')):
    for f in glob.glob('/tmp/lg34/check-*-%s-*.txt'%c):
        for l in open(f,errors='ignore'):
            m=re.match(r'ORDER (\S+) (\S+) (\d+) (\d+) (\d+) \| PLAN\s+([\d.]+) s done\s+([\d.]+) h (\d+)',l)
            if m and m.group(1)==w: (J if w==tj else S).setdefault((int(m.group(3)),int(m.group(4))),float(m.group(7)))
r=[]
for f in sorted(glob.glob(D+'/rnd1J_*.txt*')):
    i,s=map(int,re.search(r'rnd1J_(\d+)_(\d+)',f).groups()); p=[l for l in open(f,errors='ignore') if l.startswith('PLAN')]
    if not p: continue
    t=float(re.search(r'([\d.]+) h',p[-1]).group(1)); t0=float(re.search(r'([\d.]+) h',p[0]).group(1)); ss=[S.get((x,401)) for x in L[i][1]]; c=J.get((i,s)); r.append((t,c,f.endswith('.txt')))
    print('%3d %d first %8.2f now %8.2f%s cloud %s %s | single max %s sum %s | %s'%(i,s,t0,t,'' if f.endswith('.txt') else ' (runs)',c,'%+.1f %%'%(100*(t/c-1)) if c else '',max(x or 0 for x in ss),round(sum(x or 0 for x in ss),1) if None not in ss else '?',', '.join(L[i][0])))
q=[100*(a/b-1) for a,b,d in r if b and d]
if q: m=sum(q)/len(q); print('mean %+.2f %% +- %.2f of %d, shorter by 1 %%: %d, longer: %d'%(m,(sum((x-m)**2 for x in q)/max(1,len(q)-1)/len(q))**0.5,len(q),sum(x<-1 for x in q),sum(x>1 for x in q)))

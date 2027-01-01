import re,sys
g=[];n=0
for l in open(sys.argv[1]):
    m=re.match(r'L1 (\S+) ([\d.]+) -> ([\d.]+) h (\d+) over (.*)',l)
    if not m: continue
    n+=1; a,b=float(m[2]),float(m[3])
    if a-b>0.3: g.append((100*(b/a-1),m[1],a,b,m[5].strip()[:60]))
g.sort(); print(n,'plans',len(g),'shorter')
for x in g[:int(sys.argv[2]) if len(sys.argv)>2 else 30]: print('%.2f %% %s %.1f -> %.1f over %s'%x)

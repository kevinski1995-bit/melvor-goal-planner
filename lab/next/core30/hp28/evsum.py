import re,sys
cur=None; R={}
for l in open(sys.argv[1]):
    m=re.match(r'== before (\d+)',l)
    if m: cur=m[1]; R[cur]=[]; print(l[:150].strip()); continue
    m=re.match(r'part (\d+) (\S+) x([\d.]+) (\w+) \| (.*)',l)
    if not m: continue
    b=None
    for q in m[5].split(' | '):
        z=re.match(r'(\S+): ([\d.]+)/h need ([\d.]+)',q)
        if z and (b is None or float(z[2])>b[1]): b=(z[1],float(z[2]),float(z[3]))
    R[cur].append((int(m[1]),m[2],float(m[3]),m[4],b))
ks=list(R); a=R[ks[0]]; c=R[ks[-1]]
for x,y in zip(a,c):
    if x[4] is None or y[4] is None or abs(x[4][1]/y[4][1]-1)>0.25: print(x[0],x[1],'x%.2f'%x[2],x[3],'|',x[4],'|',y[4])
for k in ks: print(k,'hours',round(sum(x[2]/x[4][1] for x in R[k] if x[4] and x[0]%5!=4),2),'none',sum(1 for x in R[k] if x[4] is None),'of',len(R[k]))

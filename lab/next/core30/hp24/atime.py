import glob,re,sys,collections
# atime.py <folder> <file part> <tagA> <tagB>: best plan at 8, 15, 25, 40 s and at the end, B against A, over all pairs
F,pt,A,B=sys.argv[1:5]; D=collections.defaultdict(dict)
for f in glob.glob(f'{F}/*{pt}*'):
    for l in open(f,errors='replace'):
        m=re.match(r'ORDER (\S+) (\S+) (\S+) (\S+) (\S+) \|(.*)',l)
        if not m: continue
        t,c,g,s=m.group(1),m.group(2),m.group(3),m.group(4); z=re.findall(r'(\d+\.\d):(\d+\.\d+)',l.split('|')[-1])
        if z: D[(c,g,s)][t]=[(float(a),float(b)) for a,b in z]
def at(z,t):
    b=None
    for a,v in z:
        if a<=t: b=v if b is None else min(b,v)
    return b
P=[(k,v[A],v[B]) for k,v in D.items() if A in v and B in v]; print(len(P),'pairs')
for t in (8,12,16,20,25,30,35,40,45,1e9):
    r=[at(b,t)/at(a,t)-1 for k,a,b in P if at(a,t) and at(b,t)]
    if len(r)>1:
        m=sum(r)/len(r); sd=(sum((x-m)**2 for x in r)/(len(r)-1))**.5/len(r)**.5; print(f'{t:>12} n {len(r):3d} {100*m:+.2f} % +-{100*sd:.2f}')
n=[(len(a),len(b)) for k,a,b in P]; print('plans shown',sum(x for x,_ in n)/len(n),sum(x for _,x in n)/len(n))

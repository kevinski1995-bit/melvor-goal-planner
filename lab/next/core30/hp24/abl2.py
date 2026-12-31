import sys,re,glob
D=sys.argv[1]; pat=sys.argv[2]; T={}; J={}; F={}
for f in glob.glob(D+'/'+pat+'*'):
    for l in open(f,errors='replace'):
        if not l.startswith('ORDER'): continue
        h=l.split('|')[0].split()
        # ORDER tag case only seed secs
        m=re.search(r'ORD ([\d.]+) h',l)
        if not m: continue
        tag,case,only,seed=h[1],h[2],h[3],h[4]
        T.setdefault((case,only),{}).setdefault(tag,{})[seed]=float(m[1])
tags=['t512','t533','t535','t538']
def mean(x): return sum(x)/len(x) if x else float('nan')
for k in sorted(T):
    r=T[k]; out=[]
    for t in tags: v=list(r.get(t,{}).values()); out.append('%s n%d %.2f'%(t,len(v),mean(v)))
    b=r.get('t512',{}); c=[]
    for t in tags[1:]:
        s=[x for x in r.get(t,{}) if x in b]; d=[(r[t][x]/b[x]-1)*100 for x in s]
        if d:
            m=mean(d); sd=(sum((x-m)**2 for x in d)/max(1,len(d)-1))**.5/len(d)**.5
            c.append('%s %+.2f±%.2f (%d)'%(t,m,sd,len(d)))
    print(k[0],k[1],' | '.join(out),'||',' '.join(c))
for t in tags[1:]:
    d=[]
    for k in T:
        b=T[k].get('t512',{}); r=T[k].get(t,{})
        d+=[(r[x]/b[x]-1)*100 for x in r if x in b]
    if d: m=mean(d); sd=(sum((x-m)**2 for x in d)/max(1,len(d)-1))**.5/len(d)**.5; print('all',t,'%+.2f ± %.2f'%(m,sd),len(d))
for a,b in (('t533','t535'),('t535','t538'),('t533','t538')):
    d=[]
    for k in T:
        p=T[k].get(a,{}); r=T[k].get(b,{}); d+=[(r[x]/p[x]-1)*100 for x in r if x in p]
    if d: m=mean(d); sd=(sum((x-m)**2 for x in d)/max(1,len(d)-1))**.5/len(d)**.5; print(a,'->',b,'%+.2f ± %.2f'%(m,sd),len(d))

# mkfirsts57.py <firsts in> <firsts out> <reach parts..>: the beginnings for an amount of an item: the stored plans that really have that many of it first (reach.js) before those that only make a good start by estimate
import json,sys,math
f=json.load(open(sys.argv[1])); R={}
for p in sys.argv[3:]:
    for it,d in json.load(open(p)).items():
        for q,l in d.items(): R.setdefault(it,{}).setdefault(q,[]).extend(l)
G=f['grounds']['items']; out={}; n=m=0
for it in sorted((set(G)|set(R))-{'gp'}):
    r={q:sorted(l,key=lambda z:z[2])[:3] for q,l in R.get(it,{}).items()}; g=G.get(it,{}); A=sorted({int(q) for q in list(r)+list(g)}); o={}
    for q in A:
        a=r.get(str(q),[]); near=min(g,key=lambda x:abs(math.log(int(x)/q))) if g else None; b=g[near] if near and abs(math.log(int(near)/q))<1.3 else []
        l=[]; 
        for z in ([a[0]] if a else [])+b[:1]+a[1:2]+b[1:2]+a[2:3]+b[2:3]:
            if not any(z[0]==y[0] for y in l): l.append(z)
        if l: o[str(q)]=l[:3]; n+=1; m+=bool(a)
    if o: out[it]=o
f['grounds']['items']=out;
g=f['grounds']['gp']; o={}
for q in sorted({int(x) for x in g}|{int(x) for x in R.get('gp',{})}):
    a=sorted(R.get('gp',{}).get(str(q),[]),key=lambda z:z[2])[:3]; near=min(g,key=lambda x:abs(math.log(int(x)/q))); b=g[near] if abs(math.log(int(near)/q))<1.3 else []; l=[]
    for z in a[:1]+b[:1]+a[1:2]+b[1:2]+a[2:]+b[2:]:
        if not any(z[0]==y[0] for y in l): l.append(z)
    if l: o[str(q)]=l[:3]
f['grounds']['gp']=o; print({k:[z[0]+' '+str(round(z[2]/3600,1)) for z in l] for k,l in o.items()});
json.dump(f,open(sys.argv[2],'w'),separators=(',',':')); print(len(out),'items',n,'amounts',m,'with a plan that has it')

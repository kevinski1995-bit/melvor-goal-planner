import json,os,sys,collections
d=sys.argv[1]; n=0; C=collections.Counter(); G=collections.Counter(); ex={}
for f in sorted(os.listdir(d)):
    if not f.endswith('.json'): continue
    try: p=json.load(open(d+'/'+f))
    except Exception: continue
    L=p if isinstance(p,list) else [p]
    for q in L:
        g=q.get('genes') if isinstance(q,dict) else None
        if not g: continue
        n+=1; seen=set()
        for x in g:
            if isinstance(x,list) and x and x[0]=='do' and len(x)>3 and isinstance(x[3],list) and x[3][0]=='gp':
                a=x[1]; C[a]+=1; seen.add(a)
        for a in seen: G[a]+=1; ex.setdefault(a,f)
print(n,'plans'); print(C.most_common(25)); print([(a,G[a],ex[a]) for a in G if 'otion' in a])

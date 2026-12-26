import json
A={}
for k in (0,1):
    for key,m in json.load(open(f'/tmp/m17/prior_{k}.json')).items():
        e=A.setdefault(key,{})
        for a,x in m.items(): e[a]=e.get(a,0)+x
O={'xp':{},'items':{},'gp':{}}
for key,m in A.items():
    s=sum(m.values()); l=[(a,round(x/s,2)) for a,x in sorted(m.items(),key=lambda z:-z[1])[:6] if x/s>=0.03]
    if not l: continue
    k=key.split('|')
    if k[0]=='g': O['gp'][k[1]]=dict(l)
    elif k[0]=='x': O['xp'].setdefault(k[1],{})[k[2]]=dict(l)
    else: O['items'].setdefault(k[1],{})[k[2]]=dict(l)
json.dump(O,open('/tmp/m17/lore.json','w'),separators=(',',':')); print(len(O['items']),len(O['xp']),len(O['gp']))

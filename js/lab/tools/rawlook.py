import json,sys
D=json.load(open('/tmp/melvor_game/melvorDemo.json')); F=json.load(open('/tmp/melvor_game/melvorFull.json'))
for n,X in (('demo',D),('full',F)):
    d=X.get('data',X)
    print(n, list(X.keys())[:8], [ (k,len(d[k]) if hasattr(d[k],'__len__') else d[k]) for k in list(d.keys())][:40])
d=D['data']
its=[i for i in d['items'] if 'dropTable' in i]
print(len(its), json.dumps(its[0])[:900])
m=[x for x in d['monsters'] if x['id']=='Leech' or x.get('name')=='Leech']
print(json.dumps(m[:1])[:1200])
d=F['data']
its=[i for i in d['items'] if 'dropTable' in i]
print(len(its), json.dumps(its[0])[:900])
m=[x for x in d['monsters'] if x['id']=='Leech' or x.get('name')=='Leech']
print(json.dumps(m[:1])[:1500])

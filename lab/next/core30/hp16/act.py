import json,sys
T=json.load(open('/tmp/m17/js86e/tables.json')); a=[a for a in T['acts'] if a.get('key')==sys.argv[1] or a.get('id')==sys.argv[1]][0]
print({k:(v if len(json.dumps(v))<160 else '...%d'%len(json.dumps(v))) for k,v in a.items()})
for n,c in enumerate(a.get('combos') or []):
    if n in (0,2,4,8): print(n,json.dumps({k:v for k,v in c.items()})[:420])
print(len(a.get('combos') or []))

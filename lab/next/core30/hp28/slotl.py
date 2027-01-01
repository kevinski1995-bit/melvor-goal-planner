import json,sys
d=json.load(open(sys.argv[1])); p=d.get('plan') or d; g=p['genes']
print(len(g), p.get('seconds',0)/3600)
for k,x in enumerate(g):
    if x[0]=='slots' or (x[0]=='buy' and ('Slot' in str(x[1]) or 'Equipment_Set' in str(x[1]))): print(k,x)

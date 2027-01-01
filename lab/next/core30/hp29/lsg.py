import json,sys,re
# lsg.py <plan.json> <from> <to>: short list of the genes
d=json.load(open(sys.argv[1])); g=d['plan']['genes'] if 'plan' in d else d['genes']
a=int(sys.argv[2]); b=int(sys.argv[3])
for k in range(a,min(b,len(g))):
    print(k, re.sub(r'melvor\w+:','',json.dumps(g[k]))[:230])

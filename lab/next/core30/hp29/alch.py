# alch.py <plan files..>: the steps with Item Alchemy of saved plans
import sys,json
for f in sys.argv[1:]:
    try: d=json.load(open(f))
    except Exception: continue
    p=d.get('plan') or d; g=p.get('genes') or []; l=[(k,x[1].split(':',1)[1],x[2],x[3][:3]) for k,x in enumerate(g) if x[0]=='do' and 'ItemAlchemy' in x[1]]
    if l: print(f.split('/')[-1],len(g),'|',' ; '.join(f"{k} {a} {c} {json.dumps(u)}" for k,a,c,u in l)[:420])

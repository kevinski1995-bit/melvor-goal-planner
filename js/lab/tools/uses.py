import json,sys
# uses.py <file> <item..>: steps that make or use an item
d=json.load(open(sys.argv[1]))
for it in sys.argv[2:]:
    n=0
    for k,b in enumerate(d['blocks']):
        s=json.dumps({x:v for x,v in b.items() if x not in('ord','sells','product','cond')}); c=b.get('cond') or {}
        if ':'+it+'"' in s or c.get('item','').endswith(':'+it):
            print(it,k,'%.1fh'%(b['t']/3600),'%.0fm'%(b['dt']/60),b.get('k'),str(b.get('act')).split(':')[-1],'inp' if any(x.endswith(':'+it) for x in b.get('inp') or []) else '', {x:v for x,v in c.items()}, [z for z in b.get('cost') or [] if z[0].endswith(':'+it)], [z for z in b.get('needs') or [] if str(z[0] if isinstance(z,list) else z).endswith(':'+it)]); n+=1
            if n>6: break

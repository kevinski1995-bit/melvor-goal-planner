import json,sys
for f in sys.argv[1:]:
    try: d=json.load(open(f))
    except Exception as e: print(f,'no',e); continue
    g=d.get('genes') or (d.get('best') or {}).get('genes'); 
    if not g: print(f,'no genes',list(d)[:8]); continue
    key=lambda x: json.dumps(x[:4] if x[0]=='do' else x)
    seen={}; n=0; first=None; last=None
    for k,x in enumerate(g):
        if x[0]!='do' or x[3][0] not in('xp','mxp'): continue
        a=key(x)
        if a in seen: n+=1; first=first if first is not None else (k,seen[a]); last=(k,seen[a])
        seen[a]=k
    print(f.split('/')[-1], 'genes', len(g), 'same training step again', n, 'first', first, 'last', last)

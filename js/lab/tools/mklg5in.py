#!/usr/bin/env python3
"""mklg5in.py <out folder> <n>: the n best plans of the long runs (ev/LG3, ev/LG4) for all skills, as plans of the collection: <goal>.json is the best, <goal>~2.json the second"""
import json,glob,os,sys,datetime
O,N=sys.argv[1],int(sys.argv[2]); os.makedirs(O,exist_ok=True); now=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z'); best={}
for d in ('ev/LG3','ev/LG4'):
    for f in glob.glob('/tmp/m17/%s/*.json'%d):
        b=os.path.basename(f); x=json.load(open(f)); g=x.get('goals'); s=x.get('state')
        if not g or len(g)!=1 or g[0].get('t') not in ('all','allm') or not x.get('seconds'): continue
        if s and (any(v>1200 for k,v in s['xp'].items()) or s.get('gp') or s.get('items')): continue
        n='all%d'%g[0]['level'] + ('m' if g[0]['t']=='allm' or g[0].get('mastery') else '') + ('_over' if g[0].get('over') or 'all99mo' in b else ''); best.setdefault(n,[]).append((x['seconds'],f,x))
for n,l in sorted(best.items()):
    l.sort(key=lambda z:z[0]); c=json.load(open('/tmp/m17/pl58/'+n+'.json'))['seconds']/3600; print(f'{n:12s} pl58 {c:9.2f} |',' '.join(f'{s/3600:.2f} {f[9:]}' for s,f,x in l[:N]))
    for k,(s,f,x) in enumerate(l[:N]): json.dump({'goal':n,'seconds':s,'genes':x['genes'],'loot':x.get('loot'),'by':'js','model':19.1,'time':now,'note':'long run 27.12.'},open(f'{O}/{n}'+(f'~{k+1}' if k else '')+'.json','w'),separators=(',',':'))

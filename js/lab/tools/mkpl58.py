#!/usr/bin/env python3
"""mkpl58.py <out folder>: the plans of pl57 with better ones for all skills from the long runs (ev/LG2, ev/LG3, ..). Only where the plan is at least 0.3 % shorter. The changed ones also go to <out folder>new"""
import json,glob,os,sys,datetime,shutil,time
O=sys.argv[1]; now=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z'); best={}
for d in ('ev/LG2','ev/LG3','ev/LG4','ev'):
    for f in glob.glob('/tmp/m17/%s/*.json'%d):
        b=os.path.basename(f)
        if d=='ev' and not b.startswith(('n116_','better_')): continue
        try: x=json.load(open(f))
        except Exception: continue
        g=x.get('goals'); s=x.get('state')
        if not isinstance(x,dict) or not g or len(g)!=1 or g[0].get('t') not in ('all','allm') or not x.get('seconds'): continue
        if s and (any(v>1200 for k,v in s['xp'].items()) or s.get('gp') or s.get('items')): continue      # only a new game
        n='all%d'%g[0]['level'] + ('m' if g[0]['t']=='allm' or g[0].get('mastery') else '') + ('_over' if g[0].get('over') else '')
        if n=='all99m' and 'all99mo' in b: n='all99m_over'
        if n not in best or x['seconds']<best[n][0]: best[n]=(x['seconds'],f,x)
P='/tmp/m17/pl57/'; os.makedirs(O,exist_ok=True); os.makedirs(O+'new',exist_ok=True)
for f in os.listdir(O+'new'): os.unlink(O+'new/'+f)
for f in os.listdir(P):
    if f.endswith('.json') and not os.path.exists(O+'/'+f): os.link(P+f,O+'/'+f)
for n,(s,f,x) in sorted(best.items()):
    o=json.load(open(P+n+'.json')); y=o['seconds']; ok=s<0.997*y; print(f"{n:12s} {y/3600:9.2f} -> {s/3600:9.2f} h {100*(s/y-1):6.2f} % {'NEW' if ok else 'kept'} {f[9:]} {len(x['genes'])} genes loot {x.get('loot')}")
    if not ok: continue
    z={'goal':n,'seconds':s,'genes':x['genes'],'loot':x.get('loot'),'by':'js','model':19.1,'time':now,'note':'long run 27.12.'}; os.unlink(O+'/'+n+'.json'); json.dump(z,open(O+'/'+n+'.json','w'),separators=(',',':')); shutil.copy(O+'/'+n+'.json',O+'new/')

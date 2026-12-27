#!/usr/bin/env python3
"""mkpl59.py <in folder> <out folder> <folders with new plans, comma> <outputs of playx.js, glob>: the plans of the collection with the better ones of the last search. A new plan is taken when it is shorter than the stored one as it plays with the present rules (playx.js says how long that is).
real copies, no links: playx.js WRITE=1 mends the others afterwards. mkpl59.py diff <old folder> <new folder> <folder for what changed>"""
import json,glob,os,sys,re,shutil,datetime
if sys.argv[1]=='diff':
    A,B,O=sys.argv[2:5]; os.makedirs(O,exist_ok=True); [os.unlink(O+'/'+f) for f in os.listdir(O)]; n=m=0; t=[0,0]
    for f in sorted(os.listdir(B)):
        if not f.endswith('.json'): continue
        y=json.load(open(B+'/'+f)); x=json.load(open(A+'/'+f)) if os.path.exists(A+'/'+f) else {}
        t[0]+=x.get('seconds',0)/3600; t[1]+=y['seconds']/3600
        if x.get('genes')==y['genes'] and x.get('seconds')==y['seconds']: continue
        shutil.copy(B+'/'+f,O+'/'+f); n+=1; m+=x.get('genes')!=y['genes']
    print(n,'files differ,',m,'of them in their steps; hours %.0f -> %.0f'%tuple(t)); sys.exit()
I,O,D,G=sys.argv[1:5]; now=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z'); os.makedirs(O,exist_ok=True)
for f in os.listdir(I):
    if f.endswith('.json') and not os.path.exists(O+'/'+f): shutil.copy(I+'/'+f,O+'/'+f)
play={}
for f in glob.glob(G):
    for l in open(f):
        m=re.match(r'(\S+) \S+ does not play: .*-> fails',l)
        if m: play[m[1]]=1e18      # (all others were mended and written by playx.js WRITE=1 before: their seconds are right)
best={}; all_={}
for d in D.split(','):
    for f in glob.glob(d+'/*.json'):
        x=json.load(open(f)); g=x['goal']; all_.setdefault(g,[]).append(x['seconds'])
        if g not in best or x['seconds']<best[g]['seconds']: best[g]=x
R=[]; kept=0
for g,x in sorted(best.items()):
    o=json.load(open(I+'/'+g+'.json')); y=play.get(g,o['seconds']); s=x['seconds']
    if not s<y-0.5: kept+=1; print('kept',g,'%.3f'%(y/3600),'new %.3f'%(s/3600)); continue
    z={**{k:v for k,v in o.items() if k not in ('way','events','genes','seconds')},'seconds':s,'genes':x['genes'],'loot':x.get('loot',o.get('loot')),'by':'js','model':19.1,'time':now}; json.dump(z,open(O+'/'+g+'.json','w'),separators=(',',':')); R.append((100*(s/o['seconds']-1),g,o['seconds']/3600,y/3600,s/3600,len(all_[g])))
R.sort(); print(len(R),'taken,',kept,'kept')
for p,g,a,b,s,n in R[:25]+R[-25:]: print(f"{g:40s} stored {a:9.3f} plays {b if b<1e14 else float('inf'):9.3f} new {s:9.3f} h {p:7.2f} % of {n}")

#!/usr/bin/env python3
"""take36.py <folder with the status files> <cmd,cmd> <plans folder (links)> <out folder> [note]: the P36 lines of polish36.js (cloud lists) as plan files: <goal>.json with the fields of the stored file, but seconds, genes and loot of the new plan. The best line of a goal counts (fewest hours). Prints what changed."""
import sys,glob,os,json,gzip,base64,re
F,CM,P,O=sys.argv[1:5]; note=sys.argv[5] if len(sys.argv)>5 else ''
best={}; lines=0; stay=0; bad=[]
for c in CM.split(','):
    for f in glob.glob(f'{F}/check-*-{c}-*.txt'):
        for l in open(f,errors='replace'):
            if not l.startswith('P36 '): continue
            lines+=1; z=[x.strip() for x in l[4:].split(' | ')]
            if len(z)<8: bad.append(l[:120]); continue
            g,st,pl,me,en,bl,sec,dat=z[:8]
            if dat=='stays': stay+=1; continue
            try: d=json.loads(gzip.decompress(base64.b64decode(dat)))
            except Exception as e: bad.append(g+' '+str(e)[:60]); continue
            if g not in best or d['s']<best[g][0]: best[g]=(d['s'],d,st,pl,me,en)
os.makedirs(O,exist_ok=True); n=0; S=[]
for g,(s,d,st,pl,me,en) in sorted(best.items()):
    old=json.load(open(f'{P}/{g}.json')); new={k:v for k,v in old.items() if k not in('way','events')}; new['seconds']=s; new['genes']=d['g']
    if d.get('l') is not None: new['loot']=d['l']
    elif 'loot' in new: del new['loot']
    if note: new['note']=note
    json.dump(new,open(f'{O}/{g}.json','w'),separators=(',',':')); n+=1; S.append((s/old['seconds']-1,g,old['seconds']/3600,s/3600))
S.sort(); print('lines',lines,'stay',stay,'bad',len(bad),bad[:3],'written',n)
if S:
    print('mean %+.2f %%'%(100*sum(x[0] for x in S)/len(S)),'sum %.0f > %.0f h'%(sum(x[2] for x in S),sum(x[3] for x in S)),'longer by 1 %%: %d, shorter by 1 %%: %d'%(sum(x[0]>0.01 for x in S),sum(x[0]<-0.01 for x in S)))
    print('longest',[(g,'%.2f>%.2f'%(a,b)) for _,g,a,b in S[::-1][:12]]); print('best',[(g,'%.2f>%.2f'%(a,b)) for _,g,a,b in S[:8]])

# levmix.py <folder with noted plans <Skill>_<level>.json> <firsts in> <firsts out> [folder2 ...]: appends plans for one skill to one level to the stored ones of several goals (mixes)
import json,sys,os,glob
D,a,o=sys.argv[1:4]; d=json.load(open(a)); xpt=None
T=json.load(open('/tmp/m17/dist_669/tables.json')); xpt=T['xpt']; n=0; b0=os.path.getsize(a)
have={tuple(map(tuple,m['for'])) for m in d['mixes'] if len(m['for'])==1}
for f in sorted(glob.glob(D+'/*.json')):
    x=json.load(open(f)); g=x['goals']; assert len(g)==1 and g[0]['t']=='level',f; k=('skill:'+g[0]['skill'], xpt[g[0]['level']-1])
    if (k,) in have: print('there already',k); continue
    d['mixes'].append({'for':[list(k)],'genes':json.dumps(x['plan']['genes'],separators=(',',':'),ensure_ascii=False),'secs':x['plan']['seconds'],'farm':1}); n+=1
json.dump(d,open(o,'w'),separators=(',',':'),ensure_ascii=False); print(n,'added, mixes',len(d['mixes']),'bytes',b0,'->',os.path.getsize(o))

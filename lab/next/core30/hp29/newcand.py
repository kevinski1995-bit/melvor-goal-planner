# newcand.py <out list> [extra dirs]: the plans of lists 86, 87, 88 that are shorter than every older one for the same goals (or for new goals): "<name> <file> <steps>"
import json,glob,os,sys
K=lambda d: json.dumps(sorted([(g.get('skill') or g['t'],g.get('level')) for g in d['goals']]))
old={}
for l in open('/tmp/hp29/cand.list'):
    n,f,k=l.split(); d=json.load(open(f)); key=K(d); s=d['plan']['seconds']
    if key not in old or s<old[key]: old[key]=s
b={}
for D in ('b86','b87','b88'):
    for f in glob.glob('/tmp/hp29/%s/*.json'%D):
        d=json.load(open(f))
        if any(g['t'] not in('level','all') for g in d['goals']) or any(g.get('mastery') for g in d['goals']): continue
        key=K(d); s=d['plan']['seconds']
        if key not in b or s<b[key][0]: b[key]=(s,D+'_'+os.path.basename(f)[:-5],f,len(d['plan']['genes']))
L=[(n,f,k) for key,(s,n,f,k) in b.items() if key not in old or s<0.9995*old[key]]
open(sys.argv[1],'w').write(''.join('%s %s %d\n'%x for x in L)); print(len(b),'lists',len(L),'better or new')

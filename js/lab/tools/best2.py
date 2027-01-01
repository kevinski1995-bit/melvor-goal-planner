#!/usr/bin/env python3
"""best2.py <folder with plans name_seed.json> <mended log,log..>: long runs of the stored mixtures (ev/mixall.json): per case the stored length, what it is mended with the new rules, and the best new plan"""
import json,os,re,sys,collections
o=sys.argv[1]; M={}
for f in sys.argv[2].split(','):
    for l in open(f):
        x=l.split()
        if l.startswith('MIX ') and 'mended' in x:
            try: M[x[1]]=float(x[x.index('mended')+1])
            except ValueError: pass
b=collections.defaultdict(list); S={}
for f in os.listdir('/tmp/m17/cuts'):
    if f.endswith('.json'): d=json.load(open('/tmp/m17/cuts/'+f)); S[f[:-5]]=d['plan']['seconds']/3600
for f in os.listdir(o):
    d=json.load(open(o+'/'+f)); p=d.get('plan',d); n,s=re.sub(r'\.json$','',f).rsplit('_',1); b[n].append((p['seconds']/3600,s))
print('plans',sum(map(len,b.values())),'cases',len(b)); t=[0,0,0]; k=0
for n in sorted(b,key=lambda n:-min(b[n])[0]):
    for m in [n]:
        v=min(b[n])[0]; w=M.get(m,S[m]); t[0]+=S[m]; t[1]+=w; t[2]+=v; k+=1; print('%-10s stored %8.2f mended %8.2f new %s %+.2f %% (mended %+.2f %%)'%(m,S[m],w,' '.join('%.2f(%s)'%z for z in sorted(b[n])),100*(v/S[m]-1),100*(v/w-1)))
print('SUM',k,' '.join('%.1f'%x for x in t))

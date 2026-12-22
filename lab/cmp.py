import json,sys,numpy as np
f=sys.argv[1] if len(sys.argv)>1 else '/tmp/lp/p'; d=json.load(open(f+'.json')); x=np.load(f+'.x.npy'); y=np.load(f+'.y.npy'); pl=json.load(open(f+'.plan.json')); T=json.load(open('/home/user/gpd/js/tables.json')); sk={a['key']:T['skills'][a['skill']][8:] for a in T['acts']}
by={}; var={}
for j in np.flatnonzero(x>1):
    k=d['names'][j].split('|'); h=x[j]*d['t'][j]/3600
    if h<=0: continue
    s='Fight' if k[0]=='fight' else sk[k[1]]; z=by.setdefault(s,{}); z[k[0]]=z.get(k[0],0)+h
for s in sorted(set(by)|set(pl),key=lambda s:-pl.get(s,0)): z=by.get(s,{}); print('%-13s plan %5.0f h   program %5.0f h  %s'%(s,pl.get(s,0),sum(z.values()),{k:round(v) for k,v in z.items()}))
rows=d['rows']; o=[(y[i]*1000,rows[i]) for i in range(len(rows)) if 'Familiar' in rows[i] or 'Potion' in rows[i] or rows[i]=='gp']; o.sort(reverse=True)
print('worth of 1000 pieces in s:',', '.join('%s %.1f'%(b.split(':')[-1].replace('Summoning_Familiar_',''),a) for a,b in o[:40] if a>1e-6), 'GP per h',1/max(1e-12,y[rows.index('gp')])*3600/1e6,'M')

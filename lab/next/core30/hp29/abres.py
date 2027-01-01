# abres.py <case> <dist a> <dist b> [dist c ..]: results of ab.sh, paired by index and seed (from the json files)
import sys,glob,json,re,os
case=sys.argv[1]; D=sys.argv[2:]; R={}
for d in D:
    for f in glob.glob(f'/tmp/hp29/ab/{d}_{case}_*.json'):
        m=re.match(rf'{d}_{case}_(\d+)_(\d+)\.json$',os.path.basename(f))
        if not m: continue
        if not os.path.exists(f[:-5]+'.ok'): continue
        try: R.setdefault((int(m[1]),int(m[2])),{})[d]=json.load(open(f))['plan']['seconds']/3600
        except Exception as e: pass
L=json.load(open(f'/tmp/m17/ev/{case}.json')); nm=lambda g: (g.get('skill') or g.get('item') or g.get('dungeon') or g.get('monster') or g['t']).split(':')[-1]+str(g.get('level',g.get('qty','')))
by={}
for (i,s),v in sorted(R.items()):
    if all(d in v for d in D): by.setdefault(i,[]).append((s,[v[d] for d in D]))
tot=[[] for _ in D]
for i,l in by.items():
    me=[sum(x[1][k] for x in l)/len(l) for k in range(len(D))]; g=L[i][1]
    for k in range(1,len(D)): tot[k].append(100*(me[k]/me[0]-1))
    print(i,'+'.join(map(nm,g))[:40] if len(g)<6 else f'{len(g)} goals','|',' '.join(f'{x:.1f}' for x in me),'|',' '.join(f'{100*(me[k]/me[0]-1):+.1f}%' for k in range(1,len(D))),'|',' ; '.join(f'{s}: '+' '.join(f'{x:.1f}' for x in v) for s,v in l))
for k in range(1,len(D)):
    t=tot[k]; n=len(t); m=sum(t)/max(1,n); sd=(sum((x-m)**2 for x in t)/max(1,n-1))**.5/max(1,n)**.5 if n>1 else 0
    print(D[0],'->',D[k],n,'lists mean',f'{m:+.2f} % ± {sd:.2f}')

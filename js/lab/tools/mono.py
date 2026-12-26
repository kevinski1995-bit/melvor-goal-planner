# mono.py <folder>: hours of the plans pool_<skill>_<percent> and dung_<name>[_<times>]; <<< more of it takes less time
import json,glob,os,collections,sys
H=collections.defaultdict(dict); D=sys.argv[1]
for f in glob.glob(D+'/pool_*.json')+glob.glob(D+'/dung_*.json'):
    g=os.path.basename(f)[:-5]; a=g.rsplit('_',1); s=json.load(open(f))['seconds']/3600
    if a[1].isdigit(): H[a[0]][int(a[1])]=s
    else: H[g][1]=s
t=0
for k in sorted(H):
    v=H[k]; l=sorted(v); bad=any(v[a]>v[b]+.01 for a,b in zip(l,l[1:])); print(k, ' '.join('%d:%.1f'%(x,v[x]) for x in l), '<<<' if bad else ''); t+=sum(v[x] for x in l if not (k.startswith('dung') and x==1))
print('all new ones %.1f h'%t)

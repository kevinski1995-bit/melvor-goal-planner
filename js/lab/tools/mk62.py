#!/usr/bin/env python3
"""mk62.py <old plans> <new plans from the cloud> <whole logs ..> -> pl62 = old plans, those that do not play with the new rule replaced by the best new one; pl62n = only the replaced ones; prints what is missing and how much longer they got"""
import sys,glob,json,os,shutil,re,collections
old,new=sys.argv[1:3]; no=set()
for f in sys.argv[3:]:
    for l in open(f,errors='replace'):
        m=re.match(r'\s*NO\s+(\S+)',l)
        if m: no.add(m[1])
best={}
for f in glob.glob(new+'/*.json'):
    n=os.path.basename(f)[:-5].rsplit('_',1)[0]; j=json.load(open(f))
    if n not in best or j['seconds']<best[n][0]: best[n]=(j['seconds'],f,j)
if os.path.exists('pl62'): shutil.rmtree('pl62')
if os.path.exists('pl62n'): shutil.rmtree('pl62n')
shutil.copytree(old,'pl62'); os.makedirs('pl62n'); R=[]
for n in sorted(no):
    o=json.load(open(f'{old}/{n}.json'))
    if n not in best: continue
    s,f,j=best[n]; z={**o,'seconds':s,'genes':j['genes'],'note':'seeds are never sold 27.12.'}
    for k in ('loot',):
        if k in j: z[k]=j[k]
    json.dump(z,open(f'pl62/{n}.json','w'),separators=(',',':')); json.dump(z,open(f'pl62n/{n}.json','w'),separators=(',',':')); R.append((s/o['seconds'],n,o['seconds']/3600,s/3600))
miss=sorted(no-set(best)); print('do not play',len(no),'new plans',len(R),'missing',len(miss),' '.join(miss)[:1500]); extra=sorted(set(best)-no); print('extra',len(extra),' '.join(extra)[:300])
R.sort(); import statistics
if R:
    q=[r[0] for r in R]; print('longer by: middle %.2f %%, mean %.2f %%, 90 %% %.1f %%'%(100*(statistics.median(q)-1),100*(statistics.mean(q)-1),100*(sorted(q)[int(.9*len(q))]-1)))
    print('best',' '.join('%s %.1f>%.1f'%(n,a,b) for _,n,a,b in R[:12])); print('worst',' '.join('%s %.1f>%.1f'%(n,a,b) for _,n,a,b in R[-25:]))
    print('big',' '.join('%s %.1f>%.1f'%(n,a,b) for _,n,a,b in sorted(R,key=lambda r:r[1]) if re.match(r'all\d+m?(_over)?$',n)))

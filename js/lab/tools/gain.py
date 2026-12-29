# gain.py <old folder> <new folder> [n]: how much shorter the plans of the same goal are (same model only counts), the n biggest
import json,os,sys
a,b=sys.argv[1:3]; n=int(sys.argv[3]) if len(sys.argv)>3 else 12; l=[]; s=[0,0]
for f in os.listdir(b):
    if not f.endswith('.json'): continue
    try: x=json.load(open(a+'/'+f)); y=json.load(open(b+'/'+f))
    except Exception: continue
    s[0]+=x['seconds']; s[1]+=y['seconds']
    if abs(x['seconds']-y['seconds'])>1: l.append((x['seconds']-y['seconds'],f[:-5],x['seconds'],y['seconds']))
l.sort(reverse=True); print(len(l),'changed, shorter',sum(1 for z in l if z[0]>0),'sum %.1f -> %.1f h'%(s[0]/3600,s[1]/3600))
for z in l[:n]+[q for q in l[n:] if q[0]<0][-3:]: print('  %-36s %8.2f -> %8.2f h'%(z[1],z[2]/3600,z[3]/3600))

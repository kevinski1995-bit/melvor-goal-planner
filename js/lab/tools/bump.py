# bump.py <folder> <model>: every plan gets the model number (…+0.1 for goals with masteries stays); only for plans that were played with the core of that model
import json,sys,os
D,M=sys.argv[1],int(sys.argv[2]); c={}
for f in sorted(os.listdir(D)):
    if not f.endswith('.json'): continue
    p=D+'/'+f; d=json.load(open(p)); m=d.get('model')
    if m is None: c['none']=c.get('none',0)+1; continue
    n=M+0.1 if abs(m-int(m))>0.05 else M; c[f'{m}->{n}']=c.get(f'{m}->{n}',0)+1
    if n!=m: d['model']=n; json.dump(d,open(p+'.tmp','w'),separators=(',',':')); os.replace(p+'.tmp',p)
print(c)

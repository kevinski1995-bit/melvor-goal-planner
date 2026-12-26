# newer.py <folder A> <folder B> [out list]: plans of B that are shorter than those of A (same model rules), or that A does not have
import json,sys,os
A,B=sys.argv[1],sys.argv[2]; out=[]
for f in sorted(os.listdir(B)):
    if not f.endswith('.json'): continue
    try: b=json.load(open(B+'/'+f))
    except Exception: continue
    if 'seconds' not in b: continue
    try: a=json.load(open(A+'/'+f)).get('seconds',1e18)
    except Exception: a=1e18
    if b['seconds']<a-1e-6: out.append((f[:-5],a,b['seconds'],b.get('model')))
out.sort(key=lambda x:x[2]-x[1])
print(len(out),'shorter, hours',round(sum(min(x[1],1e9)-x[2] for x in out)/3600,2))
for x in out[:15]: print(x[0],round(x[1]/3600,3),round(x[2]/3600,3),x[3])
if len(sys.argv)>3: open(sys.argv[3],'w').write('\n'.join(x[0] for x in out)+('\n' if out else ''))

# longer.py <A> <B> [out]: plans of A that are longer than those of B (same model; env ANY=1: of any model), or missing in A
import json,sys,os
A,B=sys.argv[1],sys.argv[2]; out=[]
for f in sorted(os.listdir(B)):
    if not f.endswith('.json'): continue
    try: a=json.load(open(A+'/'+f)); b=json.load(open(B+'/'+f))
    except Exception as e: print('?',f); continue
    if a['seconds']>b['seconds']+1e-6 and (os.environ.get('ANY') or (a.get('model') or 1)<=(b.get('model') or 1)): out.append((f[:-5],a['seconds'],b['seconds']))
out.sort(key=lambda x:x[2]-x[1]); print(len(out),'longer, hours',round(sum(x[1]-x[2] for x in out)/3600,2))
for x in out[:25]: print(x[0],round(x[1]/3600,3),round(x[2]/3600,3))
if len(sys.argv)>3: open(sys.argv[3],'w').write('\n'.join(x[0] for x in out)+('\n' if out else ''))

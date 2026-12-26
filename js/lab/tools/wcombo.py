# wcombo.py <tag>: the whole against the sum of its parts (hours), worst first
import json,glob,re,sys,os
t=sys.argv[1]; G=json.load(open('/tmp/m17/ev/goalsq.json')); o=[]
nm=lambda g: (g.get('item') or g.get('skill') or g.get('action') or g.get('key') or 'GP').split(':')[-1]+' '+str(g.get('qty') or g.get('level') or '')
def secs(f):
    try: d=json.load(open(f)); return d.get('seconds') or d.get('T')
    except Exception: return None
for f in glob.glob('/tmp/m17/ev/o_D_%s_q_w*_5.json'%t):
    m=re.match(r'.*_(q_w\d+)_5.json$',f)
    if not m: continue
    g=m[1]; a=secs(f); p=[secs('/tmp/m17/ev/o_D_%s_%s_%d_5.json'%(t,g,j)) for j in range(len(G[g]))]; p=[x if x else 0 for x in p]
    if a and sum(p): o.append((a/sum(p),a/3600,[round(x/3600,2) for x in p],g,' + '.join(nm(x) for x in G[g])))
o.sort(reverse=True)
for x in o[:int(sys.argv[2]) if len(sys.argv)>2 else 60]: print('%.3f %7.2f %s %s %s'%x)
if o: print('mean %.3f n %d'%(sum(x[0] for x in o)/len(o),len(o)))

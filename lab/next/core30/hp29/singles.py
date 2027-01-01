# singles.py <tag> <seed>: every skill alone (one99, /tmp/ord_<tag>_one99_<i>_<seed>.log) against the shortest pair it is part of (cmd 46, 47): a pair can never be shorter than one of its two skills alone
import json,re,sys,glob
T,E=sys.argv[1:3]; S=json.load(open('/tmp/m17/ev/one99.json')); L=json.load(open('/tmp/m17/ev/pair99.json')); B={}
for c in (46,47,51):
    for f in glob.glob(f'/tmp/lg34/check-lg34-{c}-*.txt'):
        k=None
        for l in open(f,errors='replace'):
            m=re.match(r'CMP58 pair99 (\d+) (\d+)',l)
            if m: k=int(m[1]); continue
            m=re.match(r'STAGES .* done ([\d.]+)',l)
            if m and k is not None: B[k]=min(B.get(k,1e9),float(m[1])); k=None
one={}
for i,(s,g) in enumerate(S):
    try: one[g[0]['skill']]=min(float(l.split()[4]) for l in open(f'/tmp/ord_{T}_one99_{i}_{E}.log') if l.startswith('PLAN'))
    except Exception: pass
for s,t in one.items():
    l=[]
    for k,(st,g) in enumerate(L[:216]):
        n=[x['skill'] for x in g]
        if s in n and k in B: o=[x for x in n if x!=s][0]; l.append((B[k],o.split(':')[1],one.get(o)))
    l.sort(); print('%-13s %7.1f | '%(s.split(':')[1],t)+', '.join('%s %.1f%s'%(o,b,'' if b>=t else ' !!') for b,o,_ in l[:4]))
r=[]
for k,(st,g) in enumerate(L[:216]):
    n=[x['skill'] for x in g]
    if k in B and all(x in one for x in n): a,b=one[n[0]],one[n[1]]; r.append((B[k]/(a+b),k,n,a,b,B[k]))
r.sort(reverse=True); print('pair against the sum of both, worst:'); 
for q,k,n,a,b,p in r[:14]: print('  %.3f %3d %s %.1f + %.1f = %.1f, pair %.1f'%(q,k,' + '.join(x.split(':')[1] for x in n),a,b,a+b,p))

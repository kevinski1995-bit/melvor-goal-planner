# ratio.py <cmd> [<cmd> ..]: pairs of skills at 99 (pair99) after a search against the sum of the two skills alone (30 s, ord_o3_one99): over 1 = one skill after the other would be shorter
import json,re,glob,statistics as S,sys
L=json.load(open('/tmp/m17/ev/pair99.json')); nm=lambda g:(g.get('skill') or g.get('item') or g['t']).split(':')[-1]
O=json.load(open('/tmp/m17/ev/one99.json')); one={}
for i,x in enumerate(O):
    b=1e9
    for f in glob.glob(f'/tmp/ord_o3_one99_{i}_*.log'):
        for l in open(f,errors='replace'):
            m=re.match(r'PLAN ([\d.]+) s (\w+) ([\d.]+) h',l)
            if m: b=min(b,float(m[3]))
    one[nm(x[1][0])]=b
def rd(c):
    R={}
    for f in glob.glob(f'/tmp/lg34/check-lg34-{c}-*.txt'):
        k=None
        for l in open(f,errors='replace'):
            m=re.match(r'CMP58 pair99 (\d+) (\d+)',l)
            if m: k=int(m[1]); continue
            m=re.match(r'STAGES .* done ([\d.]+)',l)
            if m and k is not None: R[k]=min(R.get(k,1e9),float(m[1])); k=None
    return R
if __name__=='__main__':
    for c in sys.argv[1:]:
        R=rd(c); q=[]
        for i,h in R.items():
            g=L[i][1]
            if len(g)!=2: continue
            A,B=nm(g[0]),nm(g[1]); q.append((h/(one[A]+one[B]),i,A,B,h,round(one[A]+one[B],1)))
        if not q: print(c,'nothing'); continue
        q.sort(reverse=True); print(c,len(q),'over 1.0:',sum(x[0]>1 for x in q),'over 1.02:',sum(x[0]>1.02 for x in q),'mean excess where over: %.2f %%'%(100*S.mean([x[0]-1 for x in q if x[0]>1] or [0])))
        for x in q[:14]: print('  %.3f'%x[0],*x[1:])

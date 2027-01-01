# pairs99.py [n]: the lists of ev/pair99.json: 40 s (cmd 45) against 500 s (cmd 46, 47), the largest gains first
import glob,re,json,sys
L=json.load(open('/tmp/m17/ev/pair99.json')); n=int(sys.argv[1]) if len(sys.argv)>1 else 40
def name(i):
    g=L[i][1]; s=[x.get('skill','').split(':')[-1] for x in g if x.get('t')=='level' and x.get('level')==99]
    return ('28 goals + '+s[-1]) if len(g)>5 else ' + '.join(s)
A={}; B={}; C={}
for c,D in ((45,A),(46,B),(47,C)):
    for f in glob.glob(f'/tmp/lg34/check-lg34-{c}-*.txt'):
        k=None
        for l in open(f,errors='replace'):
            m=re.match(r'CMP58 pair99 (\d+) (\d+)',l)
            if m: k=int(m[1]); continue
            m=re.match(r'STAGES .* done ([\d.]+)',l)
            if m and k is not None: D[k]=float(m[1])
r=[]
for k in B:
    if k in A: b=min(B[k],C.get(k,1e9)); r.append((1-b/A[k],k,A[k],B[k],C.get(k)))
r.sort(reverse=True); print(len(A),len(B),len(C),'mean gain %.2f %%'%(100*sum(x[0] for x in r)/max(1,len(r))))
for g,k,a,b,c in r[:n]: print('%5.1f %%  %3d %-34s %7.1f -> %7.1f %s'%(100*g,k,name(k),a,b,'' if c is None else '%.1f'%c))

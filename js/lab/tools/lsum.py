# lsum.py <files..>: long runs (letters l and q): the best plan after 60, 120, 240, 360, 480 s and at the end, one line per run and the means per label
import sys,re,glob,collections
D=collections.defaultdict(list)
for a in sys.argv[1:]:
    for f in glob.glob(a):
        for l in open(f,errors='replace'):
            m=re.match(r'(\w+[lq]) s(\d+) \| .*STAGES (.*)',l)
            if not m: continue
            st=re.findall(r'([\d.]+) s (\w+) ([\d.]+)',m[3])
            if not st: continue
            v=[]
            for t in (30,60,120,240,360,480,9999):
                w=None
                for x,b,c in st:
                    if float(x)<=t: w=float(c)
                v.append(w)
            D[m[1]].append((int(m[2]),float(st[0][0]),float(st[0][2]),v,float(st[-1][0])))
for k in D:
    for s,a,b,v,e in sorted(D[k]): print(k,s,'first %.1f s %.1f h |'%(a,b),' '.join('%.1f'%x if x else '-' for x in v),'| end %.0f s'%e)
    n=len(D[k]); print(k,'mean of',n,'| first %.1f |'%(sum(x[2] for x in D[k])/n),' '.join('%.1f'%(sum(x[3][i] or 0 for x in D[k])/max(1,sum(1 for x in D[k] if x[3][i]))) for i in range(7)))

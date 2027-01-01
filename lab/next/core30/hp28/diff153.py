"""diff153.py <output of playx153 with N=900 MIN=0> [n]: hours per action in the loan and in the mended plan, the largest differences"""
import sys,re,collections
t={}; cur=None
for l in open(sys.argv[1],errors='replace'):
    m=re.match(r'^(plan|loan|mended)\b',l)
    if m: cur=m.group(1); t[cur]=collections.defaultdict(float); continue
    m=re.match(r'^\s*(\d+)\s+([\d.]+)\s+\+([\d.]+)\s+(\S+)\s+(.*?)\|',l)
    if m and cur: t[cur][re.sub(r'#\d+$','',re.sub(r'melvor[A-Za-z]*:','',m.group(4)))]+=float(m.group(3))
n=int(sys.argv[2]) if len(sys.argv)>2 else 25
for a,b in (('plan','loan'),('loan','mended')):
    if a not in t or b not in t: continue
    d=sorted(((t[b][k]-t[a][k],k) for k in set(t[a])|set(t[b])),key=lambda z:-abs(z[0]))
    print(a,round(sum(t[a].values()),2),b,round(sum(t[b].values()),2)); print('  '+', '.join(f'{k} {t[a][k]:.2f}>{t[b][k]:.2f}' for x,k in d[:n] if abs(x)>0.05))

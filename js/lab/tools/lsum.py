# lsum.py <output of x_list.js> [n]: the longest steps, with the names of the things they are for
import re, sys, json
T=[]
for l in open(sys.argv[1]):
    m=re.match(r'(\d+) ([\d.]+)h ([\d.]+)min (\S+) ?(.*)',l)
    if m: T.append((float(m[3]),m[1],m[2],m[4],m[5]))
T.sort(reverse=True); print(len(T), 'steps', round(sum(t[0] for t in T)/60,1),'h')
I=json.load(open('/tmp/m17/js57c/tables.json'))['items']
for t in T[:int(sys.argv[2]) if len(sys.argv)>2 else 60]:
    q=re.search(r'\["have",(\d+),([\d.]+)\]',t[3]); n=I[int(q[1])].split(':')[-1] if q else re.sub(r'^.*>','',t[3])[:34]
    print(f"{t[0]:7.0f}min {t[1]:>5} {t[2]:>7}h {re.sub(r'>.*','',t[3])[:40]:40} {n[:34]:34} {float(q[2]) if q else 0:10.1f} | {t[4][:120]}")

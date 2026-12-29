# lsts.py <logs..>: lstt.js results: for each goal the kinds with their hours at about 5, 9 and 20 s, the best first (by the last)
import sys,re
G={}
for f in sys.argv[1:]:
    for l in open(f):
        m=re.match(r'(q_\S+) (.{14}) (\S+)\s+(\d+) fit ([\d.]+) (.*)',l)
        if not m: continue
        t=[(int(a),float(b)) for a,b in re.findall(r'(\d+) s ([\d.]+)',m[6])]; at=lambda s: min(t,key=lambda x:abs(x[0]-s))[1]
        G.setdefault(m[1],[]).append((t[-1][1],at(5),at(9),at(13),m[2].strip(),m[3]))
for g,l in G.items():
    l.sort(); b=l[0][0]; print(g); [print('   %-14s %-20s %7.1f %7.1f %7.1f -> %7.1f  +%.1f %%'%(k,o,a,c,d,z,100*(z/b-1))) for z,a,c,d,k,o in l]

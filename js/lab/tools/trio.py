# trio.py <tag> [times]: the best of three searches side by side after so many seconds, for every goal and seed of trio.sh
import sys,glob,re,collections
T=sys.argv[1]; at=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '10,20,30,40,50,60,75,90,105').split(',')]; R=collections.defaultdict(list)
for f in glob.glob('/tmp/m17/ev/T_%s_*.log'%T):
    m=re.match(r'.*/T_%s_(.*)_(\d+)_(\d)\.log'%re.escape(T),f)
    if not m: continue
    for l in open(f,errors='replace'):
        z=l.split()
        if len(z)>2 and z[1] in('first','better','done'): R[m[1],int(m[2])].append((int(z[0]),float(z[2]),int(m[3])))
print('goal'.ljust(18),'seed',' '.join(str(a).rjust(6) for a in at),' by')
for k in sorted(R):
    o=[]; w='-'
    for a in at:
        l=[(z[1],z[2]) for z in R[k] if z[0]<=a]; b=min(l) if l else None; o.append(('%.1f'%b[0]).rjust(6) if b else '     -'); w=b[1] if b else w
    print(k[0].ljust(18),str(k[1]).rjust(4),' '.join(o),'  mate',w)

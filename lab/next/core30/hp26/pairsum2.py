"""pairsum2.py <dist a> <dist b> [n]: like pairsum.py, but with the end of the line (after reseed, whilst and recover) as well: the files /tmp/hp25/pr/<name>_<dist>.txt"""
import sys,re,glob,os
A,B=sys.argv[1:3]; N=int(sys.argv[3]) if len(sys.argv)>3 else 10; D={}
for f in glob.glob('/tmp/hp25/pr/*_%s.txt'%A):
    n=os.path.basename(f)[:-len(A)-5]
    for d in (A,B):
        p='/tmp/hp25/pr/%s_%s.txt'%(n,d)
        if not os.path.exists(p): continue
        for l in open(p,errors='replace'):
            m=re.match(r'K (\d+) rest ([\d.]+).* mended ([\d.]+).*?(?: shed ([\d.]+))?',l); s=re.search(r' shed ([\d.]+)',l); w=re.search(r' whilst ([\d.]+)',l)
            if m: D.setdefault((n,int(m[1])),{})[d]=(float(m[2]),float(m[3]),float((s or w or m)[1] if (s or w) else m[3]))
P=[(k,v[A],v[B]) for k,v in D.items() if A in v and B in v]; S={}
for k,a,b in P: S.setdefault(k[0],[]).append((k,a,b))
for n,l in sorted(S.items()):
    c=len(l); f=lambda j,i:sum(100*(x[j][i]/x[j][0]-1) for x in l)/c
    print(f'{n:18s} {c:3d} cuts mended {f(1,1):+.2f} -> {f(2,1):+.2f} % | end {f(1,2):+.2f} -> {f(2,2):+.2f} % | worst end {max(x[1][2]-x[1][0] for x in l):+.1f} -> {max(x[2][2]-x[2][0] for x in l):+.1f} h')
c=len(P); print('all',c,'mended %+.3f -> %+.3f %%'%tuple(sum(100*(x[j][1]/x[j][0]-1) for x in P)/c for j in (1,2)),'end %+.3f -> %+.3f %%'%tuple(sum(100*(x[j][2]/x[j][0]-1) for x in P)/c for j in (1,2)))
for k,a,b in sorted(P,key=lambda x:-abs(x[2][2]-x[1][2]))[:N]: print(k[0],'K',k[1],'rest',a[0],'mended',a[1],'->',b[1],'end',a[2],'->',b[2])

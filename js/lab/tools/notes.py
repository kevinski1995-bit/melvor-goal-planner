import sys,collections
for f in sys.argv[1:]:
    M=collections.defaultdict(lambda:[0,0.0,0.0]); first=None
    for l in open(f):
        if not l.startswith('  NOTE'): continue
        w=l.split(); t=float(w[1]); m=w[2]; d=float(w[3]); a=float(w[5]); b=float(w[7])
        if a<300: continue
        first=first or a; z=M[m]; z[0]+=1; z[1]+=d; z[2]+=a-b
    print(f, 'from',first); print('   '+' | '.join(f'{m} {z[0]}x {z[1]:.1f}s {z[2]:.1f}h' for m,z in sorted(M.items(),key=lambda x:-x[1][2])))

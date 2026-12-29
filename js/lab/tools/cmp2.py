# cmp2.py <glob a> <method a> <glob b> <method b>: pairwise comparison of bench outputs in files
import sys,re,glob,math
def rd(g,m):
    R={}
    for f in glob.glob(g):
        for l in open(f):
            z=re.match(r'^(\w+) (\d+) (\w+) \| ([\d.: ]+) \|',l)
            if z and z[3]==m: R[(z[1],z[2])]={int(x.split(':')[0]):float(x.split(':')[1]) for x in z[4].split()}
    return R
a,b=rd(sys.argv[1],sys.argv[2]),rd(sys.argv[3],sys.argv[4]); ks=sorted(set(a)&set(b)); print(len(a),len(b),'pairs',len(ks))
for t in (5,10,15,20,30,45,60):
    l=[(math.log(b[k][t]/a[k][t]),k) for k in ks if t in a[k] and t in b[k]]
    if not l: continue
    print(f"{t:3d} s {len(l)} pairs: b against a {100*(math.exp(sum(x for x,_ in l)/len(l))-1):+.1f}% better {sum(x<-0.005 for x,_ in l)} worse {sum(x>0.005 for x,_ in l)}")
l.sort(); last=t
def sh(z): x,k=z; t=max(set(a[k])&set(b[k])); return f"{k[0]}/{k[1]} {a[k][t]:.2f}->{b[k][t]:.2f}"
L=sorted((math.log(b[k][max(set(a[k])&set(b[k]))]/a[k][max(set(a[k])&set(b[k]))]),k) for k in ks)
print('best for b:',' '.join(map(sh,L[:12]))); print('worst for b:',' '.join(map(sh,L[::-1][:12])))

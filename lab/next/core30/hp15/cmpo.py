import re,glob
def rd(d):
    o={}
    for f in glob.glob(d):
        for l in open(f):
            m=re.search(r'(\w+) K (\d+) rest ([\d.]+) mended ([\d.]+) reseed ([\d.]+).*?ok ([\d.]+)',l)
            if m: o[(m[1],int(m[2]))]=(float(m[3]),float(m[4]),float(m[6]))
    return o
z=rd('/tmp/hp15/o475_*.txt'); a=rd('/tmp/hp15/oa/*.txt'); b=rd('/tmp/hp15/ob/*.txt'); S=[[],[],[]]
for k in sorted(z):
    if k in a and k in b:
        f=lambda q: ('%8.2f %8.2f'%q[k][1:3])
        print('%-8s %4d rest %8.2f | old %s | whole %s | +pieced %s'%(k[0],k[1],z[k][0],f(z),f(a),f(b)))
        for i,q in enumerate((z,a,b)): S[i].append((q[k][2]/z[k][0]-1)*100)
if S[0]: print(len(S[0]),['%.2f'%(sum(x)/len(x)) for x in S])

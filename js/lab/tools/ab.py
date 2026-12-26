# ab.py <log A> <log B>: final hours of the same cases of logic.js in two builds
import re,sys,math
def rd(f):
    d={}
    for l in open(f):
        m=re.match(r'g(\d+) (\S+).*?\| (.*?) \| first.*? ([\d.]+) s ([\d.]+) h, (\d+) plans?, ([\d.]+) h (\d+) steps',l)
        if m: d[int(m[1])]=(m[2]+' '+m[3],float(m[4]),float(m[5]),float(m[7]),int(m[8]))
    return d
a,b=rd(sys.argv[1]),rd(sys.argv[2]); s=n=0; st=[0,0]
for k in sorted(a):
    if k in b:
        r=b[k][3]/a[k][3]; s+=math.log(r); n+=1; st[0]+=a[k][4]; st[1]+=b[k][4]; print(k,a[k][0][:44],a[k][2],'>',a[k][3],'|',b[k][2],'>',b[k][3],'h',f'{100*(r-1):+.1f}%',a[k][4],'>',b[k][4],'steps')
if n: print(n,'cases, mean',f'{100*(math.exp(s/n)-1):+.2f}%','steps',st)

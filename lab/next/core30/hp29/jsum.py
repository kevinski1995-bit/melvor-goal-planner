"""jsum.py <files with [J] lines>...: seconds and log gain of every move of strive, per file and over all"""
import sys,re,math
A={}
for f in sys.argv[1:]:
    B={}
    for l in open(f,errors='ignore'):
        m=re.match(r'\[J\] ([\d.]+) (\S+) ([\d.]+) -> ([\d.]+) ([\d.]+) s',l)
        if m:
            x=m.group(2); w,q,s=map(float,m.groups()[2:]); g=100*math.log(w/min(w,q)) if q>0 else 0
            for D in (A,B): c=D.setdefault(x,[0,0,0]); c[0]+=1; c[1]+=s; c[2]+=g
    print(f.split('/')[-1],' '.join('%s %dx %.1fs %.1f%%'%(k,*v) for k,v in sorted(B.items(),key=lambda z:-z[1][1])))
print('ALL'); [print('%-9s %3dx %6.1f s %6.2f %% = %.2f %%/s'%(k,*v,v[2]/max(.05,v[1]))) for k,v in sorted(A.items(),key=lambda z:-z[1][1])]

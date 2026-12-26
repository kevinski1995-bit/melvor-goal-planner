# bcmp.py <log A> <log B>: last value of every goal and seed in two logs of the bench, and the mean of the ratios (B against A)
import sys,re,math
def rd(f):
    d={}
    for l in open(f):
        m=re.match(r'(?:js\S+ )?(.+?) (\d+) sm6 \| (.*?) \|',l)
        if m: d[(m[1],m[2])]=[float(x.split(':')[1]) for x in m[3].split()]
    return d
a,b=rd(sys.argv[1]),rd(sys.argv[2]); r=[];
for k in a:
    if k in b: x,y=a[k][-1],b[k][-1]; r.append(math.log(y/x)); print(k[0][:44].ljust(45),k[1],a[k][0],x,'|',b[k][0],y,'%+.1f %%'%(100*(y/x-1)))
print('mean %+.2f %% of'%(100*(math.exp(sum(r)/max(1,len(r)))-1)),len(r))

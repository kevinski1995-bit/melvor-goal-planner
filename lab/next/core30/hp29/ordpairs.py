# ordpairs.py <folder> <cmd>: which of two plans comes first (lines "J" of playx238): per skill how often and how much it is better in front
import sys,re,glob,collections
D,c=sys.argv[1:3]; R={}
for f in glob.glob(f'{D}/check-*-{c}-*.txt'):
    for l in open(f,errors='ignore'):
        m=re.match(r'J (\d+) (\w+) \| (\w+) sum ([\d.]+) best ([\d.]+) :: (.*)',l)
        if not m: continue
        i,a,b,s,w,rest=m.groups(); o=rest.split(' :: '); v=[]
        for x in o:
            t=re.findall(r'-> ([\d.]+)',x); v.append([float(y) for y in t] or [float('inf')])
        R[(a,b)]=(float(s),float(w),v)
if __name__=='__main__':
    n=len(R); S=collections.defaultdict(list); tot=[0,0,0,0]
    for (a,b),(s,w,v) in R.items():
        x,y=v[0][0],v[1][0]; d=(y-x)/min(x,y)*100; S[a].append(d); S[b].append(-d); m0=min(x,y); m1=min(min(v[0]),min(v[1])); tot[0]+=min(x,y)/s; tot[1]+=m1/s; tot[2]+=(x+y)/2/s; tot[3]+=w/s
    print(n,'pairs; against the sum: one order',round(tot[2]/max(1,n),3),'better order',round(tot[0]/max(1,n),3),'with given back',round(tot[1]/max(1,n),3),'own best before',round(tot[3]/max(1,n),3))
    for k,l in sorted(S.items(),key=lambda z:-sum(z[1])/len(z[1])): print(f'{k:13s} in front is better by {sum(l)/len(l):+6.1f} % on average, in {sum(x>0.3 for x in l)} of {len(l)}, worse in {sum(x<-0.3 for x in l)}')

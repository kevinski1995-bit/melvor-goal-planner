# cfs.py <tag>...: the cross-fit of stored plans on states: per plan the hours on each state, per mask the best on each
import sys,glob,collections
R=collections.defaultdict(dict); N={}
for t in sys.argv[1:]:
    for f in sorted(glob.glob(f'/tmp/hp29/cf/{t}_*.txt')):
        for l in open(f):
            w=l.split()
            if len(w)<8: continue
            try: h=float(w[3])
            except ValueError: h=None
            R[(t,int(w[1]))][w[2]]=h; N[(t,int(w[1]))]=(w[7],float(w[6]),w[3])
S=sorted({s for v in R.values() for s in v})
print('plans',len(R),'states',S)
for s in S:
    v=[(R[k][s]/N[k][1]-1)*100 for k in R if R[k].get(s)]; n=sum(1 for k in R if s in R[k] and R[k][s] is None); v.sort()
    print('%-12s fits %d, not %d, longer than its own length: mean %+.1f %% median %+.1f %% most %s'%(s,len(v),n,sum(v)/max(1,len(v)),v[len(v)//2] if v else 0,[round(x,1) for x in v[-5:]]))

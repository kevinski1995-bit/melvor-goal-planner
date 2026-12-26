# python3 freshtorn.py <folder> <tag-cmd>: FRESH lines (roam_g.js) by how much longer the repaired running plan is than before: does a fresh search beside it pay?
import sys,re,glob,math
R=[]
for f in glob.glob(f'{sys.argv[1]}/check-{sys.argv[2]}-*.txt'):
    for l in open(f,errors='replace'):
        if not l.startswith('FRESH '): continue
        p=[x.strip() for x in l.split(' | ')]; g=p[0].split()[1]; was=float(p[1])
        def v(s): 
            z=[None if x in('-','null','None','?') else float(x) for x in s.split()]; return z
        try: A,B,C=v(p[2]),v(p[3]),v(p[4])
        except Exception as e: continue
        R.append((g,was,A,B,C,p[5],p[6] if len(p)>6 else ''))
print(len(R),'states')
if not R: sys.exit()
def rel(a,b): return 100*(b/a-1)
for lo,hi in ((0,0.97),(0.97,1.001),(1.001,1.01),(1.01,1.03),(1.03,1.1),(1.1,1.3),(1.3,99)):
    # (by the first value there is of A)
    s=[]
    for g,was,A,B,C,k,go in R:
        a=next((x for x in A[:4] if x),None)
        if not a or not A[3] or not B[3] or not C[3]: continue
        if lo<=a/was<hi: s.append((rel(A[3],min(A[3],B[3])),rel(A[3],min(A[3],C[3])),rel(A[3],B[3]),g))
    if s: n=len(s); print('first repair %.3f-%.3f x was: n %3d  best(A,B) %+.2f %%  best(A,C) %+.2f %%  B alone %+.2f %% (better>1%%: %d, worse>1%%: %d)'%(lo,hi,n,sum(x[0] for x in s)/n,sum(x[1] for x in s)/n,sum(x[2] for x in s)/n,sum(x[2]<-1 for x in s),sum(x[2]>1 for x in s)), ' '.join(x[3] for x in sorted(s)[:5]))

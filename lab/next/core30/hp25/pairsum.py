import sys,re,glob,os
A,B=sys.argv[1:3]; D='/tmp/hp25/pr/'; tot=[];big=[]
def rd(p):
    R={}
    for l in open(p,errors='replace'):
        m=re.match(r'K (\d+) rest ([\d.]+) loan (\S+) mended (\S+) reseed (\S+)',l)
        if m:
            s=re.search(r'shed ([\d.]+)',l)
            try: R[int(m[1])]=(float(m[2]),float(m[4]),float(s[1]) if s else float(m[4]))
            except ValueError: R[int(m[1])]=(float(m[2]),None,None)
    return R
for f in sorted(glob.glob(D+'*_'+A+'.txt')):
    n=os.path.basename(f)[:-len('_'+A+'.txt')]; g=D+n+'_'+B+'.txt'
    if not os.path.exists(g): continue
    a,b=rd(f),rd(g); K=[k for k in a if k in b and a[k][1] and b[k][1]]
    if not K: print(n,'none'); continue
    da=[(a[k][1]/a[k][0]-1)*100 for k in K]; db=[(b[k][1]/b[k][0]-1)*100 for k in K]; d=[(b[k][1]/a[k][1]-1)*100 for k in K]
    print('%-16s %3d cuts  %s %+.2f %%  %s %+.2f %%  change %+.2f %%  worst %+.1f -> %+.1f h'%(n,len(K),A,sum(da)/len(K),B,sum(db)/len(K),sum(d)/len(K),max(a[k][1]-a[k][0] for k in K),max(b[k][1]-b[k][0] for k in K))); tot+=d
    big+=[(b[k][1]-a[k][1],n,k,a[k],b[k]) for k in K]
if tot: print('all',len(tot),'%+.3f %%'%(sum(tot)/len(tot)))
big.sort(key=lambda z:-abs(z[0]))
for z in big[:int(sys.argv[3]) if len(sys.argv)>3 else 12]: print('%+.1f h %s K %d rest %.1f: %.1f -> %.1f'%(z[0],z[1],z[2],z[3][0],z[3][1],z[4][1]))

# onrunsum.py <folder> <cmd,cmd..> <tag a> <tag b> [n]: runs as in the mod (onrun.sh): the length after 20, 45, 120, 200 and 300 s for two versions, list by list
import sys,re,glob,math
d,cm,a,b=sys.argv[1:5]; n=int(sys.argv[5]) if len(sys.argv)>5 else 0
R={}
for c in cm.split(','):
    for f in glob.glob('%s/check-lg34-%s-*.txt'%(d,c)):
        for l in open(f,errors='replace'):
            if not l.startswith('ONRUN '): continue
            h,_,t=l.partition(' | '); w=h.split(); R[(w[1],w[2],int(w[3]),w[4])]=[(x[0]=='A',float(x.lstrip('A').split(':')[0]),float(x.split(':')[1])) for x in t.split() if re.match(r'^A?[\d.]+:[\d.]+$',x)]
K=sorted({k[1:] for k in R if k[0]==a}&{k[1:] for k in R if k[0]==b}); print(len([k for k in R if k[0]==a]),len([k for k in R if k[0]==b]),'common',len(K))
def at(r,s):
    v=[T for A,t,T in r if not A and t<=s]; return v[-1] if v else None
out=[]
for s in (20,45,120,200,310,450,600,750,910):
    D=[]
    for k in K:
        x,y=at(R[(a,)+k],s),at(R[(b,)+k],s)
        if x and y: D.append((100*(y/x-1),k,x,y))
    if not D: continue
    m=sum(z[0] for z in D)/len(D); sd=math.sqrt(sum((z[0]-m)**2 for z in D)/max(1,len(D)-1)/len(D)); D2=sorted(z[0] for z in D)
    print('%3d s: %d lists, mean %+.2f %% +- %.2f, median %+.2f, longer by 1 %%: %d, shorter: %d'%(s,len(D),m,sd,D2[len(D2)//2],sum(z>1 for z in D2),sum(z<-1 for z in D2)))
    for g in ('few2','mix40','s99'):
        E=[z[0] for z in D if z[1][0]==g]
        if E: print('      %s %d %+.2f'%(g,len(E),sum(E)/len(E)),end='')
    print()
    out=D
for z in sorted(out,reverse=True)[:n]: print('%+.1f %% %s %d  %.1f -> %.1f  | starts %s | %s'%(z[0],z[1][0],z[1][1],z[2],z[3],' '.join('%d:%.0f'%(t,T) for A,t,T in R[(a,)+z[1]] if A),' '.join('%d:%.0f'%(t,T) for A,t,T in R[(b,)+z[1]] if A)))
if n:
    print('...')
    for z in sorted(out)[:n]: print('%+.1f %% %s %d  %.1f -> %.1f'%(z[0],z[1][0],z[1][1],z[2],z[3]))

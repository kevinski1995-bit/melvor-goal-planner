# ccmp.py <repo> <tag> <cmd a> <cmd b> [n outliers]: two commands of a shared bench job (js/lab/bench.js) goal by goal: mean ratio of the last value, by length, and the biggest differences
import subprocess,sys,re,math
R,tag,a,b=sys.argv[1:5]; n=int(sys.argv[5]) if len(sys.argv)>5 else 12
br=['origin/cloud-w0','origin/claude/project-thread-l3877d','origin/claude/project-thread-u9xjep']
V={}; N={}; G={}
for o in br:
    l=subprocess.run(['git','-C',R,'ls-tree','-r',o,'runs/status/'],capture_output=True,text=True).stdout.split('\n')
    L=[(x.split()[2],x.split('\t')[1]) for x in l if f'check-{tag}-' in x]
    if not L: continue
    out=subprocess.run(['git','-C',R,'cat-file','--batch'],input='\n'.join(h for h,_ in L)+'\n',capture_output=True,text=True).stdout
    # split by headers
    pos=0
    for h,f in L:
        m=out.index('\n',pos); size=int(out[pos:m].split()[2]); 
        t=out.encode() if False else None
        body=out[m+1:m+1+size]; pos=m+1+size+1
        c=re.search(rf'check-{tag}-(\d+)-(\d+)\.txt',f); cmd=c.group(1)
        for x in body.split('\n'):
            g=re.match(r'goal (r\d+) (.*?) \| seeds',x)
            if g: G[g.group(1)]=g.group(2)
            y=re.match(r'(r\d+) (\d+) (\w+) \| (.*?) \|',x)
            if y:
                v=[float(z.split(':')[1]) for z in y.group(4).split()]
                if v: V[(cmd,y.group(1),y.group(2))]=v
r=[]
for (c,g,s),v in V.items():
    if c==a and (b,g,s) in V: w=V[(b,g,s)]; r.append((math.log(w[-1]/v[-1]),g,s,v[0],v[-1],w[0],w[-1]))
print('pairs',len(r),'of',len([1 for k in V if k[0]==a]),len([1 for k in V if k[0]==b]))
if r:
    mean=lambda l:100*(math.exp(sum(l)/len(l))-1)
    print('mean %+.2f %%'%mean([x[0] for x in r]),' first value %+.2f %%'%mean([math.log(x[5]/x[3]) for x in r]),' sum %.1f -> %.1f h'%(sum(x[4] for x in r),sum(x[6] for x in r)),' better',sum(x[0]<-0.002 for x in r),'worse',sum(x[0]>0.002 for x in r))
    for lo,hi in ((0,2),(2,10),(10,40),(40,1e9)):
        l=[x[0] for x in r if lo<=x[4]<hi]
        if l: sd=(sum((q-sum(l)/len(l))**2 for q in l)/max(1,len(l)-1))**.5; print('  %g..%g h: %+.2f %% of %d (+- %.2f)'%(lo,hi,mean(l),len(l),100*sd/len(l)**.5))
    r.sort()
    for x in r[:n]+[None]+r[-n:]:
        print('  ...' if x is None else '  %+.1f %% %s/%s %.2f -> %.2f  %s'%(100*(math.exp(x[0])-1),x[1],x[2],x[4],x[6],G.get(x[1],'')[:90]))

"""ordtags.py <folder> <cmd,cmd..> <tag a> <tag b> [n]: ORDER lines of ordrun.sh: per list the mean of all runs of two tags (durations, jumps, mean goal), the worst and the best lists, and the means over the lists"""
import re,glob,collections,sys,math
F,C,A,B=sys.argv[1:5]; N=int(sys.argv[5]) if len(sys.argv)>5 else 10; R=collections.defaultdict(dict)
for p in C.split(','):
    for f in glob.glob(f'{F}/check-*-{p}-*.txt'):
        for l in open(f,errors='replace'):
            m=re.search(r'ORDER (\S+) (\S+) (\d+) (\d+) (\d+) \| PLAN ([\d.]+) s done ([\d.]+) h',l)
            if not m: continue
            o=re.search(r'jumps (\d+) long (\d+) mean ([\d.]+) h early ([\d.]+) h',l); t=re.search(r'\| ([\d.]+):([\d.]+) ',l)
            R[(m[2],int(m[3]))].setdefault(m[1],{})[int(m[4])]=(float(m[7]),)+(tuple(map(float,o.groups())) if o else (0,0,0,0))+((float(t[1]),float(t[2])) if t else (0,0))
L=[]; me=lambda v,i: sum(x[i] for x in v.values())/len(v)
for k,v in R.items():
    a,b=v.get(A),v.get(B)
    if a and b: L.append((100*(me(b,0)/me(a,0)-1),k,sorted(x[0] for x in a.values()),sorted(x[0] for x in b.values()),me(a,1),me(b,1),me(a,3),me(b,3),me(a,5),me(b,5)))
L.sort(reverse=True); n=max(1,len(L)); m=sum(x[0] for x in L)/n; sd=math.sqrt(sum((x[0]-m)**2 for x in L)/max(1,n-1)/n)
print(len(L),'lists',A,'->',B,'mean %+.2f %% ± %.2f'%(m,sd),'jumps %.1f -> %.1f'%(sum(x[4] for x in L)/n,sum(x[5] for x in L)/n),'mean goal %.2f -> %.2f h'%(sum(x[6] for x in L)/n,sum(x[7] for x in L)/n),'first plan after %.1f -> %.1f s'%(sum(x[8] for x in L)/n,sum(x[9] for x in L)/n),'longer by 1 %:',sum(x[0]>1 for x in L),'shorter by 1 %:',sum(x[0]<-1 for x in L))
for x in L[:N]+([('...',)] if len(L)>2*N else [])+L[max(N,len(L)-N):]: print(x[0] if x[0]=='...' else '%+.2f %% %s %d %s -> %s jumps %.1f -> %.1f'%(x[0],x[1][0],x[1][1],x[2],x[3],x[4],x[5]))

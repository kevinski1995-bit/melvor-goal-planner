"""scants.py <out folder> [n]: the modes of playx196 side by side: mean change against mode 0 in hours and percent of the rest, the largest differences"""
import sys,re,glob
D=sys.argv[1]; N=int(sys.argv[2]) if len(sys.argv)>2 else 8; R=[]
for f in sorted(glob.glob(D+'/*.txt')):
    for l in open(f):
        m=re.match(r'SCANT (\S+) K (\d+) rest ([\d.]+) loan ([\d.]+) (.*)',l)
        if not m: continue
        z={int(a):(b,int(c),int(e),int(t)) for a,b,c,e,t in re.findall(r'mode (\d+): (\S+) fixes (\d+) bank (\d+) slots \S* (\d+) ms',m.group(5))}
        R.append((m.group(1),int(m.group(2)),float(m.group(3)),float(m.group(4)),z))
M=sorted({a for r in R for a in r[4]}); num=lambda x: float(x) if re.match(r'^[\d.]+$',x) else None
B=[r for r in R if all(a in r[4] and num(r[4][a][0]) for a in M)]; print(len(R),'cuts',len(B),'complete; with a bank fix in mode 0:',sum(r[4][M[0]][2]>0 for r in B))
for a in M: print('mode',a,'against the rest %+.3f %%'%(100*sum(num(r[4][a][0])/r[2]-1 for r in B)/max(1,len(B))),'mean %+.2f h'%(sum(num(r[4][a][0])-r[2] for r in B)/max(1,len(B))),'over 1 %%: %d'%sum(num(r[4][a][0])>1.01*r[2] for r in B),'fixes %.1f'%(sum(r[4][a][1] for r in B)/max(1,len(B))),'ms %d'%(sum(r[4][a][3] for r in B)/max(1,len(B))))
for a in M[1:]:
    d=sorted(((num(r[4][a][0])-num(r[4][M[0]][0]),r) for r in B),key=lambda z:z[0]); print('mode',a,'shorter',sum(x<-0.05 for x,_ in d),'longer',sum(x>0.05 for x,_ in d),'| best',', '.join(f'{r[0]} {r[1]}: {num(r[4][M[0]][0]):.1f}>{num(r[4][a][0]):.1f}' for x,r in d[:N]),'| worst',', '.join(f'{r[0]} {r[1]}: {num(r[4][M[0]][0]):.1f}>{num(r[4][a][0]):.1f}' for x,r in d[::-1][:N]))

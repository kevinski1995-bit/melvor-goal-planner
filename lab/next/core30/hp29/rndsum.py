"""rndsum.py <folder> <cmd> <tag joint> <tag single> <names.json> [n]: every random list: the best joint plan against the longest single goal (it can never be shorter) and the sum of the singles (it should never be longer)"""
import sys,re,glob,json
fo,cmd,tj,ts,nf=sys.argv[1:6]; N=int(sys.argv[6]) if len(sys.argv)>6 else 12
L=json.load(open(nf)); J={}; S={}; bad=[]
for f in glob.glob('%s/check-*-%s-*.txt'%(fo,cmd)):
    for l in open(f,errors='ignore'):
        m=re.match(r'ORDER (\S+) (\S+) (\d+) (\d+) (\d+) \| PLAN\s+([\d.]+) s done\s+([\d.]+) h (\d+)',l)
        if not m:
            if l.startswith('ORDER') or l.startswith('BAD'): bad.append(l[:160])
            continue
        t,c,i,seed,secs,_,T,n=m.groups(); i=int(i); T=float(T)
        D=J if t==tj else S if t==ts else None
        if D is not None: D.setdefault(i,[]).append(T)
print('joint',len(J),'singles',len(S),'bad',len(bad)); [print('  ',b) for b in bad[:6]]
R=[]
for i,(names,idx) in enumerate(L):
    if i not in J: continue
    s=[min(S[x]) if x in S else None for x in idx]
    if None in s: continue
    R.append((i,min(J[i]),max(J[i]),max(s),sum(s),names,s))
print(len(R),'lists with all singles')
short=sorted(R,key=lambda r:(r[1]-r[3])/max(1,r[3])); long_=sorted(R,key=lambda r:-(r[1]-r[4])/max(1,r[4]))
print('shorter than the longest single:'); 
for r in short[:N]:
    if r[1]<r[3]*0.995: print('%3d joint %.2f (%.2f) max single %.2f %+.1f %% | %s'%(r[0],r[1],r[2],r[3],100*(r[1]/r[3]-1),'; '.join('%s %.1f'%(a,b) for a,b in zip(r[5],r[6]))))
print('longer than the sum:')
for r in long_[:N]:
    if r[1]>r[4]*1.005: print('%3d joint %.2f (%.2f) sum %.2f %+.1f %% | %s'%(r[0],r[1],r[2],r[4],100*(r[1]/r[4]-1),'; '.join('%s %.1f'%(a,b) for a,b in zip(r[5],r[6]))))
q=sorted((r[1]-r[3])/max(1e-9,r[4]-r[3]) for r in R if r[4]>r[3]*1.02)
if q: print('share of the rest beyond the longest single: median %.2f'%q[len(q)//2])

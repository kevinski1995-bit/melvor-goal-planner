# tasksum.py <folder of the status files> <tag-cmd> [lines] [out folder for the PLAN lines]: the tasks of the town as goals (taskq.js): quick searches (two seeds) against the long one, what went wrong, the largest gaps, the slowest first plans
import sys,glob,re,json,gzip,base64,os,statistics as S
fo,tag=sys.argv[1:3]; top=int(sys.argv[3]) if len(sys.argv)>3 else 12; out=sys.argv[4] if len(sys.argv)>4 else None
Q={}; bad=[]; n=0; done=0
for f in glob.glob(f'{fo}/check-{tag}-*.txt'):
    s=open(f,errors='replace').read().replace('\0',''); done+=1
    for l in s.split('\n'):
        m=re.match(r'(QUICK|LONG) g(\d+) (\d+) (\S+) (\S+) (\S+) (\S+) (\S+) (\S+) \| (.*)',l)
        if m:
            g=int(m[2]); Q.setdefault(g,{'n':m[10]}); v=[float(x) if x not in ('-','undefined','NaN') else None for x in m.groups()[3:9]]; Q[g].setdefault(m[1],[]).append(v)
        elif l.startswith('BAD'): bad.append(l[:230])
        elif l.startswith('PLAN ') and out:
            _,i,b=l.split(' ',2); d=json.loads(gzip.decompress(base64.b64decode(b))); json.dump(d,open(f'{out}/{i}.json','w')); n+=1
print(done,'parts,',len(Q),'games, bad',len(bad),'plans',n)
for b in bad[:top]: print('  ',b)
for kind,odd in (('new',0),('kko',1)):
    q=[(g,x) for g,x in Q.items() if g%2==odd]; none=[x['n'] for g,x in q if not any(v[3] for v in x.get('QUICK',[]))]; print(kind,len(q),'games, no plan in the quick search:',len(none)); [print('   ',z[:170]) for z in none[:top]]
    f=sorted(v[4] for g,x in q for v in x.get('QUICK',[]) if v[4] is not None and v[3]); 
    if f: print('   first plan: median %.1f s, 90 %% %.1f, most %.1f'%(f[len(f)//2],f[int(len(f)*.9)],f[-1]))
    r=[]; e=[]
    for g,x in q:
        a=[v[3] for v in x.get('QUICK',[]) if v[3]]; h40=[v[2] for v in x.get('QUICK',[]) if v[2]]; lo=[v[3] for v in x.get('LONG',[]) if v[3]]; best=min(a+lo) if a+lo else None
        if not best: continue
        for v in x.get('QUICK',[]):
            if v[3]: r.append((100*(v[3]/best-1),v[3],best,x['n'])); 
            if v[0]: e.append(100*(v[0]/best-1))
    if r: r.sort(); z=[y[0] for y in r]; print('   end of a quick search over the best known: median %.2f %%, mean %.2f, 90 %% %.2f; after 10 s: median %.2f, mean %.2f'%(S.median(z),S.mean(z),z[int(len(z)*.9)],S.median(e) if e else 0,S.mean(e) if e else 0)); [print('      %.1f %% %.2f (best %.2f) %s'%(a,b,c,d[:150])) for a,b,c,d in r[::-1][:top]]

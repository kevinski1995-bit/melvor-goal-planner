"""Works through all test goals with the block planner (improve.py), one goal per core, round after round, always starting from the
best plan so far: runs/plans/<goal>.json (blocks as genes), runs/plans/<goal>.txt (readable), runs/plans/index.json (times).
python3 batch.py [seconds per goal and round] [workers] [goal ...]"""
import sys, os, json, time, subprocess
import multiprocessing as mp
D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'runs','plans')
def tup(x): return tuple(tup(y) for y in x) if isinstance(x,list) else x
def load(goal):
    try:
        with open(os.path.join(D,goal+'.json'),encoding='utf8') as f: return json.load(f)
    except (OSError,ValueError): return None
def store(goal,d):
    p=os.path.join(D,goal+'.json')
    with open(p+'.tmp','w',encoding='utf8') as f: json.dump(d,f,indent=0)
    os.replace(p+'.tmp',p)
def work(a):
    goal,secs,rd=a
    try:
        from improve import Improver, Plan
        from t_search import G
        import blocks
        req=G[goal](); old=load(goal); I=Improver(req,seed=hash((goal,rd,time.time()))%10**9); pl=None; note=''
        if old:
            pl=Plan(I.E,[tup(g) for g in old['genes']])
            if not I.E.repair(pl): pl=None; note='stored plan not valid any more'
        t0=time.time()
        new=None
        if pl is None or rd%3!=2: new=I.start(10,secs=secs/6)          # fresh starts compete with the stored plan (not every third round)
        if new and pl:
            new=I.anneal(new,secs*.45,.04); z=I.anneal(pl,secs*.45,.02); pl=min(new,z,key=lambda p:p.score())
        elif new or pl: pl=I.anneal(new or pl,secs*.9,.04 if new else .02)
        if pl is None: return goal,None,None,'no plan'
        T0=old['seconds'] if old and not note else None
        if T0 is None or pl.T<T0-.5 or pl.T<=T0+.5 and len(pl.genes)<len(old['genes']):
            ev=pl.events(); 
            try:
                bl=blocks.to_blocks(req,ev); T=sum(b['dur_s'] for b in bl); ok=abs(T-pl.T)<=2+1e-4*pl.T and all(b.get('ok',True) for b in bl)
                with open(os.path.join(D,goal+'.txt'),'w',encoding='utf8') as f: f.write(f"Plan {goal}: {blocks.hms(pl.T)}, {len(bl)} Bloecke\n{'' if ok else 'ACHTUNG: Nachspielen weicht ab'}\n{blocks.render(bl)}\n")
            except Exception as e: ok=False; note+=' replay: '+repr(e)[:100]
            store(goal,{'goal':goal,'seconds':pl.T,'replay_ok':ok,'found':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'genes':pl.genes})
            if not ok: note+=' REPLAY DIFFERS'
        return goal,T0,pl.T,note
    except Exception as e:
        import traceback; traceback.print_exc(); return goal,None,None,repr(e)[:150]
def push(msg):
    r=os.path.dirname(os.path.dirname(D)); subprocess.run(f"cd {r} && git add -f runs/plans && git commit -qm '{msg}' -- runs/plans && for i in 1 2 3; do git push -q -u origin cloud-runs && break; sleep 5; done",shell=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
if __name__=='__main__':
    from t_search import G
    os.makedirs(D,exist_ok=True); secs=float(sys.argv[1]) if len(sys.argv)>1 else 60; W=int(sys.argv[2]) if len(sys.argv)>2 else len(os.sched_getaffinity(0)); L=sys.argv[3:] or [g for g in G if g!='hp10']; rd=int(os.environ.get('ROUND',0)); last=time.time()
    while True:
        t0=time.time(); print(f"round {rd}: {len(L)} goals, {secs:.0f} s each, about {len(L)*secs*1.1/W/60:.0f} min",flush=True)
        with mp.get_context('spawn').Pool(W,maxtasksperchild=12) as P:
            for g,a,b,n in P.imap_unordered(work,[(g,secs,rd) for g in L]):
                print(f"{time.strftime('%H:%M:%S')} {g:10} {'-' if a is None else f'{a/3600:.3f}'} -> {'-' if b is None else f'{b/3600:.3f}'} h {n}",flush=True)
                if time.time()-last>900: last=time.time(); push('plans')
        push(f'plans round {rd}'); rd+=1; secs=min(secs*1.5,600)

"""Fast parallel search: t_psearch.py goal seconds workers [s|h] [report seconds] [both|plan|proof] [--eps 0.05]
plan:  only actions the LP values (fast, finds good plans, proves nothing)
proof: every available action, bounded by LP reduced costs (its lower bound is proven)
both:  plan for at most half the time, then proof starting from the best plan found
--eps: tolerance, default 0.05: done once the plan is proven to be at most 5 % slower than the best one; 0 = exact"""
import sys, os, time
from psearch import *
from t_search import G
def save(goal,r,pl,UB,proven,eps,stages):
    """plan + blocks to runs/ after every phase, so a run that is killed keeps its best plan"""
    import reference
    if pl: reference.export(goal,pl,UB,proven,eps)
    try:                                       # the best plan as blocks for the player / the mod, checked by replaying it
        import blocks
        bl=blocks.to_blocks(r,pl); T=sum(b['dur_s'] for b in bl); end=bl[-1]['until'] if bl else []
        ok=abs(T-UB)<=2 and {'type':'goal'} in end and all(b.get('ok',True) for b in bl)
        note='' if ok else 'ACHTUNG: Nachspielen weicht vom Plan der Suche ab\n'
        d=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'runs')
        with open(os.path.join(d,f'blocks_{goal}.txt'),'w',encoding='utf8') as fh: fh.write(f"Plan {goal}: {hms(UB)}, {len(bl)} Bloecke\n{note}\n{blocks.render(bl)}\n")
        with open(os.path.join(d,f'blocks_{goal}.json'),'w',encoding='utf8') as fh: json.dump({'goal':goal,'seconds':UB,'replay_ok':ok,'stages':[[e,*v] for e,v in stages.items()],'blocks':bl},fh,indent=1,default=str)
        print('BLOCKS',len(bl),'replay ok' if ok else f'REPLAY DIFFERS: {T:.1f} s instead of {UB:.1f} s, end {end}',flush=True)
    except Exception as e: print('BLOCKS failed:',repr(e),flush=True)

if __name__=='__main__':
    eps=0.05
    if '--eps' in sys.argv: i=sys.argv.index('--eps'); eps=float(sys.argv[i+1]); del sys.argv[i:i+2]
    goal=sys.argv[1]; tl=int(sys.argv[2]) if len(sys.argv)>2 else 600
    W=int(sys.argv[3]) if len(sys.argv)>3 else os.cpu_count() or 4
    cuts=sys.argv[4] if len(sys.argv)>4 else 's'; rep=int(sys.argv[5]) if len(sys.argv)>5 else 60
    print(time.strftime('start %H:%M:%S'),'time limit',hms(tl),'latest end',time.strftime('%H:%M',time.localtime(time.time()+tl)),flush=True)
    r=G[goal](); t0=time.time(); UB,best=first_plan(r,True,W,eps)
    if not best:                               # no play-out reached the goal: the old greedy planner knows more mechanics
        h,p=plan(r); UB=h*3600 if h else INF
        if h: best=[(x[0],'buy','shop:'+x[2]) if x[1]=='shop' else (x[0],'buy',x[2]) if x[1]=='build' else x for x in p.plan]   # same words as the search
    print(f"start plan {UB/3600:.4f} h after {time.time()-t0:.0f} s",flush=True)
    mode=sys.argv[6] if len(sys.argv)>6 else 'both'; t0=time.time(); stages={}; proven=rootp=0.0
    for every in {'plan':(False,),'proof':(True,),'both':(False,True)}[mode]:
        left=tl-(time.time()-t0); left=left/2 if mode=='both' and not every else left
        print('phase',('plan','proof')[every],flush=True)
        o=run(r,UB=UB,plan=best,tlimit=left,report=rep,workers=W,cuts=cuts,name=goal+(' Planen',' Beweisen')[every],every=every,eps=eps,proven=proven,rootp=rootp,stages=stages,begin=t0,
          status=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'runs',f'status_{goal}.json'))
        UB=o['UB_h']*3600; best=o['plan']; proven=o['proven_h']*3600; rootp=o['root_h']*3600
        if best: save(goal,r,best,UB,proven,eps,stages)
        print('PHASE',('plan','proof')[every],{k:v for k,v in o.items() if k!='plan'},flush=True)
        if eps in stages: break                # already proven over all actions
    pl=o.pop('plan'); print('RESULT',o,flush=True)
    for x in pl or []:
        if x[1]!='sell': print(x)
    save(goal,r,pl,UB,proven,eps,stages)

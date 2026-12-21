"""Fast parallel search: t_psearch.py goal seconds workers [s|h] [report seconds] [both|plan|proof] [--eps 0.01]
plan:  only actions the LP values (fast, finds good plans, proves nothing)
proof: every available action, bounded by LP reduced costs (its lower bound is proven)
both:  plan for at most half the time, then proof starting from the best plan found
--eps: tolerance, default 0.01: done once the plan is proven to be at most 1 % slower than the best one; 0 = exact"""
import sys, os, time
from psearch import *
from t_search import G
if __name__=='__main__':
    eps=0.01
    if '--eps' in sys.argv: i=sys.argv.index('--eps'); eps=float(sys.argv[i+1]); del sys.argv[i:i+2]
    goal=sys.argv[1]; tl=int(sys.argv[2]) if len(sys.argv)>2 else 600
    W=int(sys.argv[3]) if len(sys.argv)>3 else os.cpu_count() or 4
    cuts=sys.argv[4] if len(sys.argv)>4 else 's'; rep=int(sys.argv[5]) if len(sys.argv)>5 else 60
    print(time.strftime('start %H:%M:%S'),'time limit',hms(tl),'latest end',time.strftime('%H:%M',time.localtime(time.time()+tl)),flush=True)
    r=G[goal](); h,p=plan(r); UB=h*3600 if h else INF; print('planner UB',h,flush=True)
    mode=sys.argv[6] if len(sys.argv)>6 else 'both'; best=p.plan if h else None; t0=time.time(); stages={}; proven=0.0
    for every in {'plan':(False,),'proof':(True,),'both':(False,True)}[mode]:
        left=tl-(time.time()-t0); left=left/2 if mode=='both' and not every else left
        print('phase',('plan','proof')[every],flush=True)
        o=run(r,UB=UB,plan=best,tlimit=left,report=rep,workers=W,cuts=cuts,name=goal+(' Planen',' Beweisen')[every],every=every,eps=eps,proven=proven,stages=stages,begin=t0,
          status=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'runs',f'status_{goal}.json'))
        UB=o['UB_h']*3600; best=o['plan']; proven=o['proven_h']*3600
        print('PHASE',('plan','proof')[every],{k:v for k,v in o.items() if k!='plan'},flush=True)
        if eps in stages: break                # already proven over all actions
    pl=o.pop('plan'); print('RESULT',o,flush=True)
    for x in pl or []:
        if x[1]!='sell': print(x)

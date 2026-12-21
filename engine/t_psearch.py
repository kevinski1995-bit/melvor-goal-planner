"""Fast parallel search: t_psearch.py goal seconds workers [s|h] [report seconds]"""
import sys, os, time
from psearch import *
from t_search import G
if __name__=='__main__':
    goal=sys.argv[1]; tl=int(sys.argv[2]) if len(sys.argv)>2 else 600
    W=int(sys.argv[3]) if len(sys.argv)>3 else max(1,(os.cpu_count() or 4)-4)
    cuts=sys.argv[4] if len(sys.argv)>4 else 's'; rep=int(sys.argv[5]) if len(sys.argv)>5 else 60
    print(time.strftime('start %H:%M:%S'),'time limit',hms(tl),'latest end',time.strftime('%H:%M',time.localtime(time.time()+tl)),flush=True)
    r=G[goal](); h,p=plan(r); UB=h*3600 if h else INF; print('planner UB',h,flush=True)
    o=run(r,UB=UB,plan=p.plan if h else None,tlimit=tl,report=rep,workers=W,cuts=cuts,name=goal,
          status=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'runs',f'status_{goal}.json'))
    pl=o.pop('plan'); print('RESULT',o,flush=True)
    for x in pl or []:
        if x[1]!='sell': print(x)

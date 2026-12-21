import sys, os
from search import *
G={'wc40':lambda:g_level('melvorD:Woodcutting',40),'fish60':lambda:g_level('melvorD:Fishing',60),
   'thiev50':lambda:g_level('melvorD:Thieving',50),'wc20':lambda:g_level('melvorD:Woodcutting',20),
   'agi30':lambda:g_level('melvorD:Agility',30),'dragonaxe':lambda:g_shop('melvorD:Dragon_Axe'),
   'gp1m':lambda:g_gp(1000000),'att30':lambda:g_level('melvorD:Attack',30),
   'fletch30':lambda:g_level('melvorD:Fletching',30),'craft20':lambda:g_level('melvorD:Crafting',20)}
if __name__=='__main__':
    goal=sys.argv[1]; tl=int(sys.argv[2]) if len(sys.argv)>2 else 600
    W=int(sys.argv[3]) if len(sys.argv)>3 else max(1,(os.cpu_count() or 4)-2)
    r=G[goal]()
    h,p=plan(r); UB=h*3600 if h else INF; print('planner UB',h,flush=True)
    S=Search(r)
    o=S.run(UB=UB,plan=p.plan if h else None,tlimit=tl,report=60,workers=W)
    pl=o.pop('plan'); print('RESULT',o,flush=True)
    for x in pl or []:
        if x[1]!='sell': print(x)

import sys,json
from planner2 import *
which=sys.argv[1]
G={'wc40':lambda:g_level('melvorD:Woodcutting',40),
   'agi50':lambda:g_level('melvorD:Agility',50),
   'fish60':lambda:g_level('melvorD:Fishing',60),
   'shark1000':lambda:g_item('melvorD:Shark',1000),
   'runite200':lambda:g_item('melvorD:Runite_Bar',200),
   'dragonaxe':lambda:g_shop('melvorD:Dragon_Axe'),
   'thiev50':lambda:g_level('melvorD:Thieving',50),
   'herb50':lambda:g_level('melvorD:Herblore',50),
   'summ40':lambda:g_level('melvorD:Summoning',40),
   'farm50':lambda:g_level('melvorD:Farming',50),
   'astro40':lambda:g_level('melvorD:Astrology',40),
   'agi30':lambda:g_level('melvorD:Agility',30),
   'att30':lambda:g_level('melvorD:Attack',30),
   'gp1m':lambda:g_gp(1000000),
   'oakmastery50':lambda:g_mastery('melvorD:Oak',50),
}
r=G[which]()
o=certify(r,maxnodes=int(sys.argv[2]) if len(sys.argv)>2 else 40,tlimit=int(sys.argv[3]) if len(sys.argv)>3 else 1200,plan_tlimit=int(sys.argv[4]) if len(sys.argv)>4 else 300,log=True)
pl=o.pop('plan')
print('RESULT',json.dumps(o,default=str),flush=True)
for x in (pl or []):
    if x[1] not in ('sell',) and (x[1]!='do' or x[3]>300): print(x)

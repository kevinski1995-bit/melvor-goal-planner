# ck53.py <js> <plans folder> <queue file>: det_check and stock_check of all plans of a folder in the cloud (360 lines each)
import sys
j,p,q=sys.argv[1:4]; L=[]
for tool in ('det_check.js','stock_check.js'):
    for i in range(360): L.append(f"cd /tmp/m17/{j}; PLANS=/tmp/m17/{p} node --max-old-space-size=2400 {tool} {i}/360 | tail -n 6 | cut -c1-300")
open(q,'w').write('\n'.join(L)+'\n'); print(len(L))

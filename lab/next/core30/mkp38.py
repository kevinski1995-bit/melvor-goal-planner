#!/usr/bin/env python3
"""mkp38.py <folder with rep*.txt of replay34c.js> <js no> <plans[,more]> <out.q> [secs] [seed]: for polish38.js.  mkp36.py <folder with rep*.txt of replay34c.js> <js no> <plans> <out.q> [secs] [seed]: the stored plans that play differently with a new core, one line each for polish36.js, the long ones first (so every part of the cloud list gets one of them)"""
import sys,glob,os,re,json
F,J,D,O=sys.argv[1:5]; DD=','.join('/tmp/m17/'+x for x in D.split(',')); D=D.split(',')[0]; S=sys.argv[5] if len(sys.argv)>5 else '60'; seed=sys.argv[6] if len(sys.argv)>6 else '1'; L=[]
for f in sorted(glob.glob(F+'/rep[0-9]*.txt')):
    for l in open(f):
        m=re.match(r'(\S+) stored (\S+) first (.*)',l)
        if m and os.path.exists(f'/tmp/m17/{D}/{m[1]}.json'): L.append((os.path.getsize(f'/tmp/m17/{D}/{m[1]}.json'),m[1],float(m[2]),m[3]))
L.sort(reverse=True); print(len(L),'plans', sum(not re.match(r'[\d.]+$',x[3]) for x in L),'do not play')
open(O,'w').write('\n'.join(f'cd /tmp/m17; timeout 1500 node -r ./cpuclock.js --max-old-space-size=3600 polish38.js /tmp/m17/js{J}/ {DD} {g} {S} {seed} 2>&1 | grep "^P36\\|ERROR\\|crash\\|play" | cut -c1-240000' for _,g,_,_ in L)+'\n')

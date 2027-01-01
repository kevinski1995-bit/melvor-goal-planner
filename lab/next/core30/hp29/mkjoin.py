#!/usr/bin/env python3
"""mkjoin.py <dist number> <js> <out.q> [T1 T2 T3] [seed]: playx221.js for every pair of ev/pair99.json: its own best plan against its parts one behind the other. Plans: pj/p<i>.json (own), sj/<Skill>.json (singles), sj/goals28.json"""
import json,sys,os,shutil
D,J,O=sys.argv[1:4]; T=(sys.argv[4:7] or ['40','80','200']); seed=sys.argv[7] if len(sys.argv)>7 else '1'
c=json.load(open('/tmp/m17/ev/pair99.json')); b=json.load(open('/tmp/hp29/pairbest.json')); n=lambda g: g['skill'].split(':')[1]; L=[]
size=lambda f: len(json.load(open(f))['plan']['genes'])
for i in range(len(c)):
    g=c[i][1]; own=f'pj/p{i}.json'; parts=[f'sj/{n(x)}.json' for x in g] if len(g)==2 else ['sj/goals28.json',f'sj/{n(g[-1])}.json']
    k=[size('/tmp/m17/'+own),sum(size('/tmp/m17/'+f) for f in parts)]; res='1.4' if max(k)<300 else '1'
    L.append((k[1],f"cd /tmp/m17; NAME=j{i} T1={T[0]} T2={T[1]} T3={T[2]} SEED={seed} SAVE=/tmp/jn{D}_{i}.json FILES=/tmp/m17/{'+/tmp/m17/'.join(parts)} RES={res} PLAYX=/tmp/m17/playx221.js PLAYB=/tmp/m17/{own} node -r ./cpuclock.js --max-old-space-size=3600 logic_pb.js /tmp/m17/dist_{D}/ /tmp/m17/{J}/ 0/1 2000 5 5 1 1 2>&1 | grep JOIN | cut -c1-600; node pl2.js /tmp/jn{D}_{i}.json j{i}"))
L.sort(key=lambda z:-z[0]); open(O,'w').write('\n'.join(x for _,x in L)+'\n'); print(len(L))

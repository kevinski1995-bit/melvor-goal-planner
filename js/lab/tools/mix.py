# mix.py <js dir>: methods of Core/Planner/Search that a mixin (arms.js and others, laid over the prototypes) also defines
import re,sys,glob,os
D=sys.argv[1]; own={}
for f in ('core.js','planner.js','search.js'):
    for l in open(D+'/'+f,encoding='utf8'):
        m=re.match(r'  (?:get |static )?([A-Za-z_$][\w$]*)\(.*\) \{',l)
        if m and m[1] not in ('if','for','while','switch','constructor','function'): own.setdefault(m[1],f)
hit=[]
for f in sorted(glob.glob(D+'/*.js')):
    b=os.path.basename(f)
    if b in ('core.js','planner.js','search.js'): continue
    s=open(f,encoding='utf8').read()
    if 'prototype' not in s and 'Object.assign' not in s: continue
    for m in re.finditer(r'^\s{2,4}([A-Za-z_$][\w$]*)\([^()]*(?:\([^()]*\)[^()]*)*\) \{',s,re.M):
        if m[1] in own: hit.append((m[1],own[m[1]],b))
print('mixins over own methods:',hit)

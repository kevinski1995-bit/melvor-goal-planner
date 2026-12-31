#!/usr/bin/env python3
"""mkfirsts75.py <old firsts> <old plans> <refitted plans> <out>: numbers of steps in firsts.json for plans that were made to fit again (a few steps gone or added): counted anew by comparing the old and the new genes, instead of working out everything once more (fpipe2.sh, 15 min)"""
import json,sys,os,difflib
F,A,B,O=sys.argv[1:5]; f=json.load(open(F)); M={}
for n in os.listdir(B):
    g=n[:-5]; a=[json.dumps(x) for x in json.load(open(f'{A}/{n}'))['genes']]; b=[json.dumps(x) for x in json.load(open(f'{B}/{n}'))['genes']]; M[g]=(difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes(),len(a),len(b))
def step(g,n):
    ops,la,lb=M[g]
    if n>=la: return lb
    for t,i,j,k,l in ops:
        if i<=n<=j: return k+(n-i) if t=='equal' else (k if n==i else l)
    return min(n,lb)
c=0
def walk(o,p=''):
    global c
    if isinstance(o,dict):
        for k,v in o.items():
            if k!='mixes': walk(v,p+'/'+k)
    elif isinstance(o,list):
        if len(o)>1 and isinstance(o[0],str) and o[0] in M and isinstance(o[1],(int,float)):
            n=step(o[0],o[1]); c+=n!=o[1]
            if n!=o[1]: print(p[-60:],o[0],o[1],'->',n)
            o[1]=n
        else:
            for n,v in enumerate(o): walk(v,p+'['+str(n)+']')
walk(f); json.dump(f,open(O,'w'),separators=(',',':'),ensure_ascii=False); print(c,'changed')

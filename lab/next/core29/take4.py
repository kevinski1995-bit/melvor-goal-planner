#!/usr/bin/env python3
"""take4.py <plans> <changed plans> <list of goals whose stored plan is not allowed any more> <files or patterns with PLAN lines, or json files of one plan ..>: the best plan of each goal goes into both folders: for a goal of the list always (its old plan sells potions that nothing needs), for the others only when it is shorter"""
import sys,json,gzip,base64,os,glob,re
P,N,BL=sys.argv[1:4]; B={}; tags={}
forced={l.split()[0] for l in open(BL) if re.match(r'[A-Za-z_]+\S* [\d.]+ ',l)}
def add(g,d,t):
    if g not in B or d['seconds']<B[g][0]['seconds']: B[g]=(d,t)
for a in sys.argv[4:]:
    for f in glob.glob(a):
        if f.endswith('.json'): d=json.load(open(f)); add(d['goal'],d,'json'); continue
        for l in open(f,errors='replace'):
            m=re.search(r'PLAN (\S+) (\S+)_(\d+) (\S+)\s*$',l)
            if m:
                try: d=json.loads(gzip.decompress(base64.b64decode(m[4])))
                except Exception as e: print('broken line',f[-40:],m[2]); continue
                add(m[2],d,m[1])
n=0; w=0; S0=S1=0; miss=[g for g in sorted(forced) if g not in B]
for g,(d,t) in sorted(B.items()):
    p=f'{P}/{g}.json'
    if not os.path.exists(p): print('no such plan',g); continue
    o=json.load(open(p)); a=o['seconds']; b=d['seconds']
    if g in forced or b<a-0.5:
        extra=set(o)-set(d)-{'way','events'}
        s=json.dumps(d,separators=(',',':')); open(p,'w').write(s); open(f'{N}/{g}.json','w').write(s); n+=1; tags[t]=tags.get(t,0)+1
        if g in forced: w+=1; S0+=a/3600; S1+=b/3600
        if extra or '-v' in os.environ.get('OPT',''): print(g,round(a/3600,3),'->',round(b/3600,3),t,'missing keys '+str(extra) if extra else '')
print('forced',len(forced),'replaced',w,'of them from',round(S0,1),'to',round(S1,1),'h; without a new plan:',miss); print('changed',n,tags)

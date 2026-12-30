#!/usr/bin/env python3
"""mklg31.py: lg31 = the core js69f (label ups) next to the runs of lg29 (own = 0.5.30, tab = js66a) and lg30 (new = js68a): cases h k r f with 12 seeds, w0 w4 with 9 (six of them new for own as well), n14 u1 u4 b1 with 3, the others with 2; letter l = case h with 250 s, own and ups, 12 seeds. mklg31.py <parts> <out.q> <dist> <js>"""
import re,sys
N=int(sys.argv[1]); D,J=sys.argv[3:5]; L=open('/tmp/m17/lg28.q').read().split('\n'); one={}
for l in L:
    m=re.search(r'CASES=(\S+) ONLY=(\d+) .* 0/1 2000 (\d+) (\d+) (\d+) (\d+) .*"s/\^/(own)(\w) s(\d+) ',l)
    if m: one.setdefault((m[1],int(m[2])),(l,int(m[3]),m[6],m[8]))
out=[]
def add(l,s0,let,lab,sd,d,j,sec=None,to=None):
    q=l.replace('dist_213/',d+'/').replace('js61h/',j+'/'); q=re.sub(r'(0/1 2000 \d+ \d+ \d+) '+s0+' ',r'\g<1> '+str(sd)+' ',q)
    if sec: q=re.sub(r'0/1 2000 \d+ ','0/1 2000 %d '%sec,q)
    q=re.sub(r'"s/\^/own'+let+r' s\d+ ',f'"s/^/{lab}{to or let} s{sd} ',q); assert f'{lab}{to or let} s{sd} ' in q and d in q and j in q; return q
for (f,k),(l,sec,s0,let) in one.items():
    key=let+str(k); n=12 if let in 'rhkf' else 9 if key in ('w0','w4') else 3 if key in ('n14','u1','u4','b1') else 2
    for sd in range(301,301+n):
        out.append((sec+45,add(l,s0,let,'ups',sd,D,J)))
        if key in ('w0','w4') and sd>303: out.append((sec+45,add(l,s0,let,'own',sd,'dist_213','js61h')))
    if let=='h':
        for sd in range(301,313):
            for lab,d,j in (('ups',D,J),('own','dist_213','js61h')): out.append((295,add(l,s0,let,lab,sd,d,j,250,'l')))
Q=[[0,[]] for _ in range(N)]
for s,l in sorted(out,key=lambda x:-x[0]): p=min(Q,key=lambda t:t[0]); p[0]+=s; p[1].append(l)
m=max(len(t[1]) for t in Q); o=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while o[-1]=='true': o.pop()
open(sys.argv[2],'w').write('\n'.join(o)+'\n'); print(len(one),'cases',len(out),'runs',len(o),'lines, longest part',round(max(t[0] for t in Q)/60,1),'min, sum',round(sum(t[0] for t in Q)/12/60,1),'min on 12 cores')

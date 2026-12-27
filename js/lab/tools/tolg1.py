#!/usr/bin/env python3
"""tolg1.py <folder of the collection> <out folder> <goals ..>: like tolg.py, for goals with nothing but levels (smith80, magic90)"""
import json,sys,os,glob
P,O,*L=sys.argv[1:]; os.makedirs(O,exist_ok=True); T=json.load(open('/tmp/m17/js56k/tables.json')); a=json.load(open('/tmp/m17/ev/P59/all80.json'))
X=[0]; p=0
for l in range(1,99): p+=int(l+300*2**(l/7)); X.append(p//4)
for g in L:
    G=T['goals'][g]; xp=G.get('xp') or []; rest={k:v for k,v in G.items() if k!='xp' and v}
    b=json.load(open(f'{P}/{g}.json')); goals=[{'t':'level','skill':T['skills'][s],'level':max(i+1 for i,v in enumerate(X) if v<=x+2)} for s,x in xp]
    json.dump({**a,'name':g,'goals':goals,'seconds':b['seconds'],'genes':b['genes']},open(f'{O}/{g}.json','w')); print(g,goals,list(rest)[:4],round(b['seconds']/3600,2),len(b['genes']))

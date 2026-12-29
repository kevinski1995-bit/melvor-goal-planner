#!/usr/bin/env python3
"""scan_brew.py <plans> <tables.json> [gloves]: the stored plans whose steps for money sell potions (Herblore), with their hours: name hours steps"""
import sys,json,os
P,TB=sys.argv[1:3]; T=json.load(open(TB)); H=T['skills'].index('melvorD:Herblore'); K={a['key'] for a in T['acts'] if a.get('skill')==H}
K|={k for k,l in T['tiers'].items() if any(T['acts'][n].get('skill')==H for n in l)}; out=[]
for f in sorted(os.listdir(P)):
    d=json.load(open(P+'/'+f)); G=T['goals'][d['goal']] if isinstance(d['goal'],str) and d['goal'] in T['goals'] else {}
    n=0; m=0
    for g in d['genes']:
        if g[0]=='do' and g[1] in K:
            u=g[3]
            if u[0]=='gp' or u[0]=='goal' and G.get('gp',0)>0: n+=1
            elif u[0]=='sec' and u[1]==1: m+=1
    if n or m: out.append((d['seconds']/3600,f[:-5],n,m,len(d['genes'])))
out.sort(); print(len(out),'plans'); 
for h,f,n,m,l in out: print(f,'%.2f'%h,n,m,l)

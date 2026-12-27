#!/usr/bin/env python3
"""seedlp.py <json of x_seedlp.js>: least hours for all kinds of the goal at the rates of each moment (everything from nothing, and only what is missing then), with the mix"""
import sys,json
from scipy.optimize import linprog
d=json.load(open(sys.argv[1])); G=d['goal']; I=list(G); print('plan %.1f h'%d['T'])
for r in d['res']:
    L=r['L']
    for what,need in (('all',[G[i] for i in I]),('rest',[max(0,G[i]-r['has'][i]) for i in I])):
        z=linprog([1]*len(L),A_ub=[[-x['y'].get(i,0) for x in L] for i in I],b_ub=[-n for n in need],method='highs')
        print('at %5.1f h Thieving %d %s: %s'%(r['h'],r['th'],what,'%.1f h'%z.fun if z.success else z.message),'; '.join('%s %.1f h'%(L[k]['a'],z.x[k]) for k in sorted(range(len(L)),key=lambda k:-z.x[k]) if z.success and z.x[k]>0.2), '| dear:', ', '.join('%s %.2f h'%(I[k],-z.ineqlin.marginals[k]*need[k]) for k in sorted(range(len(I)),key=lambda k:z.ineqlin.marginals[k]*need[k])[:6]) if z.success else '')

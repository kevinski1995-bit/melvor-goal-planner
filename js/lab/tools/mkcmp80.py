#!/usr/bin/env python3
"""mkcmp80.py <new dist> <old dist> <seeds> <secs>: ORDER80: whole searches from scratch with the goals one after another (new) and without (old), same seeds, for lists with two goals and more"""
import sys,json
N,O,K,S=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); L=[]
C=[('farmkko',[0,1,2,3]),('kk1',[0,5,9,14]),('hard7',range(7)),('few2',range(0,36,3)),('few',range(0,18,2)),('pairs',range(0,18,2)),('s99',range(0,16,2)),('near2',[4,8,12]),('herbfarm3',[0,3,6])]
T=[(c,g) for c,l in C for g in l if len(json.load(open(f'/tmp/m17/ev/{c}.json'))[g][1])>1]
for s in range(K):
    for c,g in T:
        for t,D in (('new',N),('old',O)): L.append(f'cd /tmp/m17; EVD=dist_{N} EVJ=js86k bash ordrun.sh dist_{D} {c} {g} {S} {200+s} {t}{D}')
open('/tmp/m17/cmp80.q','w').write('\n'.join(L)+'\n'); print(len(T),'lists',len(L),'runs')

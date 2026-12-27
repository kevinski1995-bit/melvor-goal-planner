#!/usr/bin/env python3
"""tolg.py <folder of the collection> <out folder> <goals ..>: plans of the collection in the format of xp2.js (state of a new game and goals from ev/LG4)"""
import json,sys,os,glob
P,O,*L=sys.argv[1:]; os.makedirs(O,exist_ok=True)
for g in L:
    a=json.load(open(sorted(glob.glob(f'/tmp/m17/ev/LG4/{g}_5*.json'))[0])); b=json.load(open(f'{P}/{g}.json'))
    json.dump({**a,'seconds':b['seconds'],'genes':b['genes']},open(f'{O}/{g}.json','w')); print(g,round(b['seconds']/3600,2),len(b['genes']))

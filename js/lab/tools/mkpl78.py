#!/usr/bin/env python3
"""mkpl78.py <plans> <new plans> <out folder> <folder for the ones that were taken>: the stored plans with the new ones that are shorter (hard links)"""
import sys,os,json
A,B,O,U=sys.argv[1:5]; os.makedirs(O); os.makedirs(U); n=0; gain=0; worse=[]
for f in sorted(os.listdir(A)):
    if not f.endswith('.json'): continue
    src=f'{A}/{f}'
    if os.path.exists(f'{B}/{f}'):
        a=json.load(open(src))['seconds']; b=json.load(open(f'{B}/{f}'))['seconds']
        if b<a-1: src=f'{B}/{f}'; n+=1; gain+=a-b; os.link(src,f'{U}/{f}')
        elif b>a+1: worse.append((f[:-5],round(a/3600,2),round(b/3600,2)))
    os.link(src,f'{O}/{f}')
print('taken',n,'hours less',round(gain/3600,1),'longer ones left out',len(worse),worse[:8])

#!/usr/bin/env python3
"""ratecmp.py <x_rates of the long plan .json> <folder with those of the single plans>: experience an hour of the steps that are there for a skill, by bands of levels, in the long plan and in the plan for that skill alone; the bands where the long plan is slower first, with the hours that this costs"""
import json,sys,glob,os
A=json.load(open(sys.argv[1])); L=A['L']; N={'agi':'Agility','astro':'Astrology','att':'Attack','cook':'Cooking','craft':'Crafting','def':'Defence','fire':'Firemaking','fish':'Fishing','fletch':'Fletching','herb':'Herblore','hp':'Hitpoints','magic':'Magic','mine':'Mining','pray':'Prayer','range':'Ranged','rune':'Runecrafting','slay':'Slayer','smith':'Smithing','str':'Strength','summ':'Summoning','thiev':'Thieving','wc':'Woodcutting'}; R=[]
for f in glob.glob(sys.argv[2]+'/*[0-9][0-9].json'):
    n=os.path.basename(f)[:-7]
    if n not in N: continue
    s=N[n]; B=json.load(open(f))['o'].get(s); a=A['o'].get(s)
    for b in range(len(L)-1):
        t,x,z,_=a[b]; t2,x2,z2,_2=B[b]
        if t<1 or not x or not x2: continue
        r,r2=x/t*3.6,x2/t2*3.6; top=lambda m: ' '.join(f'{k} {v[0]/3600:.1f}h@{v[1]/v[0]*3.6:.0f}k' for k,v in sorted(m.items(),key=lambda e:-e[1][0])[:3])
        R.append((t/3600-x/r2/1000,f'{s:12} {L[b]:2}-{L[b+1]:2} {t/3600:6.1f}h {r:5.0f}k/h alone {t2/3600:6.1f}h {r2:5.0f}k/h | {top(_)} || {top(_2)}'))
R.sort(key=lambda r:-r[0])
for d,t in R[:int(sys.argv[3]) if len(sys.argv)>3 else 30]: print(f'{d:6.1f}h {t}')

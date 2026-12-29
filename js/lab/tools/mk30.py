#!/usr/bin/env python3
"""mk30.py: ev/k30cases.json: goals of all kinds from the rebuilt game of 29.12. (bank full), many of them several things at once, with pools and masteries"""
import json
st='/tmp/m17/ev/st29.json'; k=json.load(open('/tmp/m17/ev/k29cases.json'))[0][1]
S=lambda s,l:{'t':'level','skill':'melvorD:'+s,'level':l}; I=lambda i,q:{'t':'item','item':i,'qty':q}; P=lambda s,x:{'t':'pool','skill':'melvorD:'+s,'xp':x}; M=lambda a,l:{'t':'mastery','action':a,'level':l}; A=lambda l:{'t':'all','level':l}
T=json.load(open('/tmp/m17/js59q/tables.json')); nm={s.split(':')[1]:n for s,n in zip(T['skills'],T['nm'])}; pool=lambda s,f:P(s,round(nm[s]*500000*f))
mids=T['mids']; m=lambda s:next(x for x in mids if x.endswith(':'+s))
seeds=[g for g in k if g['t']=='item' and 'Seed' in g['item']]; rest=[g for g in k if g not in seeds]
C=[[A(60)],[A(70)],[A(80)],[A(90)],[A(99)],
   [S('Thieving',99)],[S('Firemaking',99),S('Woodcutting',99)],[S('Attack',90),S('Strength',90),S('Defence',90)],[{'t':'gp','qty':20000000}],
   [pool('Firemaking',.95),pool('Cooking',.5)],[pool('Fishing',.95),pool('Woodcutting',.5),pool('Mining',.5)],[pool('Smithing',.5),pool('Thieving',.5),S('Mining',80)],
   seeds[:12]+[S('Thieving',90),pool('Thieving',.5)],seeds[8:16]+[pool('Cooking',.95),S('Cooking',90),S('Fishing',95)],rest+seeds[:6],
   [pool(s,.25) for s in ('Woodcutting','Fishing','Firemaking','Cooking','Mining','Smithing','Thieving','Fletching','Crafting','Runecrafting')],
   [S('Woodcutting',85),S('Fishing',90),S('Firemaking',85),S('Cooking',85),S('Mining',80),S('Smithing',80),S('Thieving',85),S('Fletching',80),S('Crafting',80),S('Agility',70)],
   [M(m('Raw_Shark'),99),M(m('Yew'),90),pool('Fishing',.5),S('Woodcutting',90)],[I('melvorD:Dragon_Bones',200),I('melvorD:Runite_Bar',300),S('Prayer',70),S('Slayer',70)]]
json.dump([[st,c] for c in C],open('/tmp/m17/ev/k30cases.json','w')); print(len(C)); print([[(g.get('skill') or g.get('item') or g.get('action') or g['t']).split(':')[-1]+str(g.get('level') or g.get('qty') or g.get('xp') or g.get('amount')) for g in c][:4] for c in C])

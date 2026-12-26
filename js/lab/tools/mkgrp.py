# mkgrp.py <dist from> <dist to> <name=plan of trace2k.js:skill,skill:level> ..: a copy of a dist with group plans (several skills together) in its library, for tests
import sys,json,shutil,os
N={'Attack':'att','Strength':'str','Defence':'def','Hitpoints':'hp','Ranged':'range','Magic':'magic','Prayer':'pray','Slayer':'slay','Fishing':'fish','Cooking':'cook','Mining':'mine','Smithing':'smith','Woodcutting':'wc','Firemaking':'fire','Fletching':'fletch','Crafting':'craft','Runecrafting':'rune','Herblore':'herb','Thieving':'thiev','Summoning':'summ','Astrology':'astro','Agility':'agi'}
A,B=sys.argv[1:3]
if os.path.exists(B): shutil.rmtree(B)
shutil.copytree(A,B); S=json.load(open(B+'/seeds.json')); T=json.load(open(B+'/tables.json')); F=T['firsts']; F.setdefault('tasks',{}); xpt=T['xpt']
for z in sys.argv[3:]:
    n,x=z.split('='); f,sk,L=x.split(':'); d=json.load(open(f)); g=d['new']; S['grp_'+n]=json.dumps(g,separators=(',',':')) if isinstance(next(iter(S.values())),str) else g
    one=sum(json.load(open('/tmp/m17/pl54/'+N[x]+L+'.json'))['seconds'] for x in sk.split(',')); F.setdefault('groups',{})['grp_'+n]=[['melvorD:'+x for x in sk.split(',')],xpt[int(L)-1],round(one-d['seconds'])]; print('grp_'+n,len(g),'steps',round(d['seconds']/3600,1),'h, singles',round(one/3600,1))
json.dump(S,open(B+'/seeds.json','w'),separators=(',',':')); json.dump(T,open(B+'/tables.json','w'),separators=(',',':'))

#!/usr/bin/env python3
"""putpl.py: the settled plans (pl58s) and the exact seconds of the others (ev/px58_*.txt) into pl58new, and pl58new into pl58 (hard links are cut first)"""
import json,os,re,glob,shutil
B='/tmp/m17/'; H=3600
for f in sorted(os.listdir(B+'pl58s')):
    g=f[:-5]; a=json.load(open(B+'pl57/'+f)); z=json.load(open(B+'pl58s/'+f)); print(g, round(a['seconds']/H,2),'->',round(z['seconds']/H,2)); assert z['seconds']<a['seconds'] and z['goal']==g and z.get('genes')
    os.path.exists(B+'pl58new/'+f) and os.unlink(B+'pl58new/'+f); shutil.copyfile(B+'pl58s/'+f,B+'pl58new/'+f)
for t in glob.glob(B+'ev/px58_*.txt'):
    for l in open(t):
        m=re.match(r'(\w+) plays ([\d.]+) -> ([\d.]+)',l)
        if not m or m[1]=='plays': continue
        f=m[1]+'.json'; x=json.load(open(B+'pl58new/'+f)); x['seconds']=float(m[3]); os.unlink(B+'pl58new/'+f); json.dump(x,open(B+'pl58new/'+f,'w'),separators=(',',':')); print(m[1],'seconds',m[3])
for f in os.listdir(B+'pl58new'):
    os.path.exists(B+'pl58/'+f) and os.unlink(B+'pl58/'+f); shutil.copyfile(B+'pl58new/'+f,B+'pl58/'+f)
print(len(os.listdir(B+'pl58')),'plans')

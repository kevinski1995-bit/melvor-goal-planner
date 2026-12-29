# flag26.py: first plans for the new goals of the library (pool_<skill>_<percent>, dung_<name>_<times>), before tune1.q (index 13)
import json
p='/home/user/gpd/js/flags.json'; f=json.load(open(p)); c=f['check']; assert c['tag']=='rel17' and c['cmds'][13][3]=='tune1.q', c['cmds'][13]
c['cmds'].insert(13,['--max-old-space-size=2400','js/lib.js','$p/$n','60']); json.dump(f,open(p,'w'),indent=1)
for i,x in enumerate(c['cmds']): print(i, (x[3],x[2][:8]) if 'far' in x[0] else x[-3:])

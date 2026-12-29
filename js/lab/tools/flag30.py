# flag30.py <lab commit>: pm98.q (several goals, 55q against 55r) behind fin1.q, kills.q and tasks.q from the same commit. Only commands that no machine has begun
import json,sys
H=sys.argv[1]; p='/home/user/gpd/js/flags.json'; f=json.load(open(p)); c=f['check']; assert c['tag']=='rel17'
cmds=c['cmds']; name=lambda x: x[3] if 'far' in x[0] else ' '.join(x[-3:]); N=[name(x) for x in cmds]
assert N.index('fin1.q')==15 and N.index('kills.q')==16 and N.index('tasks.q')==17; cmds[16][2]=cmds[17][2]=H
cmds.insert(16,['js/lab/far.js','$p/$n',H,'pm98.q']); json.dump(f,open(p,'w'),indent=1)
for i,x in enumerate(cmds): print('new',i,name(x)[:60],x[2][:8])

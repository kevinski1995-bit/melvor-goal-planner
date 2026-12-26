# flag29.py <lab commit>: the tasks of the town (tasks.q) behind the kills, kills.q from the same commit. Only commands that no machine has begun
import json,sys
H=sys.argv[1]; p='/home/user/gpd/js/flags.json'; f=json.load(open(p)); c=f['check']; assert c['tag']=='rel17'
cmds=c['cmds']; name=lambda x: x[3] if 'far' in x[0] else ' '.join(x[-3:])
i=[name(x) for x in cmds].index('fin1.q'); k=[name(x) for x in cmds].index('kills.q'); assert i==15 and k==16; cmds[k][2]=H
cmds.insert(k+1,['js/lab/far.js','$p/$n',H,'tasks.q']); json.dump(f,open(p,'w'),indent=1)
for i,x in enumerate(cmds): print('new',i,name(x)[:60],x[2][:8])

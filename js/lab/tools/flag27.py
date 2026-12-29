# flag27.py <lab commit>: after tune1 (13): several skills to 99 (14), this build against the last release (15), kills (16), the new goals of the library searched on (17), then the tests that were there, the twins once more, the long rounds last. Only commands that no machine has begun
import json,sys
H=sys.argv[1]; p='/home/user/gpd/js/flags.json'; f=json.load(open(p)); c=f['check']; assert c['tag']=='rel17'
cmds=c['cmds']; name=lambda x: x[3] if 'far' in x[0] else ' '.join(x[-3:])
for i,x in enumerate(cmds): print('old',i,name(x)[:60])
assert cmds[13][3]=='tune1.q' and cmds[14][3]=='jt10.q' and cmds[15][3]=='kl3.q' and cmds[16][3]=='tune2.q'
head=cmds[:14]; jt10,kl3,tune2=cmds[14:17]; rest=cmds[17:]
new=[['js/lab/far.js','$p/$n',H,'gap99.q'],['js/lab/far.js','$p/$n',H,'fin1.q'],['js/lab/far.js','$p/$n',H,'kills.q'],['--max-old-space-size=2400','js/polish.js','$p/$n','300','@lab/new113.txt'],jt10,tune2,['--max-old-space-size=2400','js/twins.js','$p/$n','40'],kl3]
rest=rest+[['--max-old-space-size=2400','js/polish.js','$p/$n','90','.','new']]      # (every single goal once from nothing, last)
c['cmds']=head+new+rest; json.dump(f,open(p,'w'),indent=1)
for i,x in enumerate(c['cmds']): print('new',i,name(x)[:60])

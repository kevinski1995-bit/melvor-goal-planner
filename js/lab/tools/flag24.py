# flag24.py <lab hash>: puts wh11.q (whittle: dist_55k against dist_55j, 240 games with 3 and more goals) before tune1.q (index 11, not begun by any machine)
import json,sys
n=sys.argv[1]; assert len(n)==40; p='/home/user/gpd/js/flags.json'; f=json.load(open(p)); c=f['check']; assert c['tag']=='rel17'
assert c['cmds'][11][3]=='tune1.q', c['cmds'][11]
x=list(c['cmds'][11]); x[2]=n; x[3]='wh11.q'; c['cmds'].insert(11,x); json.dump(f,open(p,'w'),indent=1)
for i,x in enumerate(c['cmds']): print(i, (x[3],x[2][:8]) if 'far' in x[0] else x[-3:])

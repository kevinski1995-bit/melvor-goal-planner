# flag25.py <lab hash>: wh11.q (first version of whittle) is dropped, some of its parts are finished: its place stays with a list without work; wh12.q comes behind it
import json,sys
n=sys.argv[1]; assert len(n)==40; p='/home/user/gpd/js/flags.json'; f=json.load(open(p)); c=f['check']; assert c['tag']=='rel17'
assert c['cmds'][11][3]=='wh11.q' and c['cmds'][12][3]=='tune1.q', c['cmds'][11:13]
x=list(c['cmds'][11]); x[2]=n; x[3]='none.q'; y=list(x); y[3]='wh12.q'; c['cmds'][11]=x; c['cmds'].insert(12,y); json.dump(f,open(p,'w'),indent=1)
for i,x in enumerate(c['cmds']): print(i, (x[3],x[2][:8]) if 'far' in x[0] else x[-3:])

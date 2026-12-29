# flag23.py <new lab hash>: the same commands with the newest test builds (fits, gp9, jt10, kl3)
import json,sys
n=sys.argv[1]; assert len(n)==40; p='/home/user/gpd/js/flags.json'; f=json.load(open(p)); c=f['check']
assert c['tag']=='rel17'
for x in c['cmds'][9:]:
    if 'far' in x[0] and x[3] in ('fits.q','gp9.q','jt10.q','kl3.q'): x[2]=n
json.dump(f,open(p,'w'),indent=1); print([(x[3],x[2][:8]) if 'far' in x[0] else x[-1] for x in c['cmds'][8:]])

# flag22.py <new lab hash>: job rel17: the plans of goals that are alike are carried over (js/twins.js) first; then which goals the first plan should begin with (fits), GP goals with masteries (gp9), the random settings, longer running plans with dist_55h (jt10), an hour of search (kl3)
import json,sys
n=sys.argv[1]; assert len(n)==40; p='/home/user/gpd/js/flags.json'; f=json.load(open(p)); c=f['check']; far=lambda q,x: ['js/lab/far.js','$p/$n',x,q]; old=c['cmds']
assert c['tag']=='rel17' and old[7][3]=='ab8.q' and old[8][3]=='tune1.q' and old[9][3]=='jt9.q' and old[10][3]=='kl2.q' and old[11][3]=='tune2.q'
c['cmds']=old[:8]+[['--max-old-space-size=2400','js/twins.js','$p/$n','40'],far('fits.q',n),far('gp9.q',n),old[8],far('jt10.q',n),far('kl3.q',n),old[11]]+old[12:]
json.dump(f,open(p,'w'),indent=1); print(c['tag'],c['parts'],len(c['machines']),len(c['cmds']),[x[3] if 'far' in x[0] else x[-1] for x in c['cmds']])

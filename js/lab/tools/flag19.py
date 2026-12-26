# flag19.py <new lab hash>: job rel17 goes on with the tests for the version after 0.5.17 (fresh search beside a running plan, random fights, an hour of search), then the rounds that shorten the plans. Commands 0 to 4 stay
import json,sys
n=sys.argv[1]; assert len(n)==40; p='/home/user/gpd/js/flags.json'; f=json.load(open(p)); c=f['check']; far=lambda q,x: ['js/lab/far.js','$p/$n',x,q]
assert c['tag']=='rel17' and c['cmds'][3][3]=='gap2_u.q' and c['cmds'][4][3]=='ab3b.q'
c['cmds']=c['cmds'][:5]+[far('fr.q',n),far('ab7c.q',n),far('kl2.q',n),
 ['--max-old-space-size=3000','js/polish.js','$p/$n','900','@lab/mist.txt'],
 ['--max-old-space-size=2400','js/polish.js','$p/$n','240','@lab/h100.txt'],
 ['--max-old-space-size=2400','js/polish.js','$p/$n','240','@lab/tasks.txt'],
 ['--max-old-space-size=3000','js/polish.js','$p/$n','900','@lab/heads2.txt'],
 ['--max-old-space-size=2400','js/polish.js','$p/$n','90','@lab/rest.txt'],
 ['LEAST=40','--max-old-space-size=2400','js/one.js','$p/$n','120','quest,vista,menus']]
json.dump(f,open(p,'w'),indent=1); print(c['tag'],c['parts'],len(c['machines']),len(c['cmds']))

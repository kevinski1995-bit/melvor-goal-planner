# flag17.py <lab hash>: the job rel17 in gpd/js/flags.json: last checks of the release, then the tests and rounds that follow
import json,sys
h=sys.argv[1]; assert len(h)==40; p='/home/user/gpd/js/flags.json'; f=json.load(open(p)); c=f['check']; far=lambda q: ['js/lab/far.js','$p/$n',h,q]
old={tuple(x): x for x in c['cmds']}
c['tag']='rel17'
c['cmds']=[far('ck53.q'),far('ab6.q'),far('roam5_r.q'),far('gap2_u.q'),far('ab3b.q'),
 ['--max-old-space-size=3000','js/polish.js','$p/$n','900','@lab/mist.txt'],
 ['--max-old-space-size=2400','js/polish.js','$p/$n','240','@lab/h100.txt'],
 ['--max-old-space-size=2400','js/polish.js','$p/$n','240','@lab/tasks.txt'],
 ['--max-old-space-size=3000','js/polish.js','$p/$n','900','@lab/heads2.txt'],
 ['--max-old-space-size=2400','js/polish.js','$p/$n','90','@lab/rest.txt'],
 ['LEAST=40','--max-old-space-size=2400','js/one.js','$p/$n','120','quest,vista,menus']]
json.dump(f,open(p,'w'),indent=1); print(c['tag'],c['parts'],len(c['machines']),len(c['cmds']))

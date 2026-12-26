# p52w: `bygone` broke when the block's own action does not make the item it is to have at all (a plan carried over from another goal, js/twins.js): nothing to cut then
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
a="if (!c || !b0.reqs.every("; assert s.count(a)==1, s.count(a)
s=s.replace(a,"if (!c || !b0 || !b0.reqs.every(")
open(p,'w').write(s); print('ok')

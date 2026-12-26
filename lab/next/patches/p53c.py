# p53c: a potion that also lies in a box counts as "to be had in another way" only when that box can be had (Potion_Box_II comes from Township only)
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
a="T.open.some(y => y[1].some(x => x[0] === i))"
assert s.count(a)==1
s=s.replace(a,"T.open.some(y => this.unit(y[0]) < 1e17 && y[1].some(x => x[0] === i))")
open(f,'w').write(s); print('ok')

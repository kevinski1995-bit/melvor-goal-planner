# p52u.py <js folder>: a block that goes on "until the goal is reached" (the last one of the library plans for 100'000 and 1'000'000 GP) stopped only for goals without masteries: with one it was taken for progress that the action fills the mastery pool of its skill,
# even where no mastery of that skill is asked for. "Steal from MAN until the goal is reached" ran for 1e71 seconds, the repair could not mend it, and every combined beginning of the search with "1'000'000 GP" and a mastery among the goals was lost
# (5M GP + Magic 99 + mastery Earth Adept Wizard Bottoms 99 + own Tellus: first plan 388 h; the repaired beginnings are at 326 h)
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
a="} if (u[0] === 'pool' || u[0] === 'goal' || u[0] === 'mxp') prog = true"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"} if (u[0] === 'pool' || u[0] === 'goal' && R > 0 || u[0] === 'mxp') prog = true")
open(p,'w').write(s); print('ok')

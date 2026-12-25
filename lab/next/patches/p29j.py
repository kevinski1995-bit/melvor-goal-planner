# p29j.py <js dir>: a fight whose bones run out asks for prayer points, whatever kind of bones brings them soonest, and may go on without. It asked for 116'000 more of the plain Bones that it had picked up itself: 20 h of Bone Offering instead of a few packs
import sys
d = sys.argv[1] + '/'; f = d + 'planner.js'; s = open(f).read()
a = "        const l = this.left(st, a, r, u, sec, true); if (l >= 1e17) {"
assert s.count(a) == 1
s = s.replace(a, "        if (combat && empty >= 0 && this.bonePt[empty] > 0 && this.vars[ci].pr.length) this.lack(st, a, 'bones', k, u, sec, ci)\n" + a)
open(f, 'w').write(s)

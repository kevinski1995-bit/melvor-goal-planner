# p62d.py <js folder> (after p62c): worth: what else a step brings only decides between equal ones. As a sum (1e-6 of the experience) it outweighed everything that is found once in 20 hours or more: gear, potions and tablets of such a step were chosen for experience
import sys
J=sys.argv[1]; f=J+'/planner.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""default: v = this.earns(u) ? this.value(r) : r.xp } return v + 1e-6 * r.xp + 1e-6 * r.aps }""","""default: v = this.earns(u) ? this.value(r) : r.xp } const e = 1e-6 * (r.xp + r.aps); return v > 0 ? v + v * Math.min(1e-3, e) : v + 1e-9 * e }      // (what else it brings only decides between equal ones: a find of once in two days is 6e-6 a second)""")
open(f,'w').write(s); print('ok')

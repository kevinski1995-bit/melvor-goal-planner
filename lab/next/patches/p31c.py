# p31c.py <js folder>: the first attempt of refit for a plan of over 1000 h with one and a half times the loot limit, which was the best one for all_99 every time (12 to 15 h shorter than with the plain limit): the first plan the player sees is a better one, and the first hours are searched for it
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r("p = this.plan(genes.map(x => ({ ...x }))); if (!this.plays(p)) return genes } finally { this.start_ = st; this.estimate() }","p = this.plan(genes.map(x => ({ ...x }))); if (!this.plays(p)) return genes; this.span_ = p.T } finally { this.start_ = st; this.estimate() }")
r("    attempt(own, rough, 4); if (best && this.T.step)","    attempt(free && this.span_ > 3.6e6 ? Math.max(own, 1.5 * base) : own, rough, 4)      // (span_: how long the stored plan takes a new character. Where one more slot costs an hour, half as much again for collecting things once more was the better limit)\n    if (best && this.T.step)")
open(f,'w').write(s)

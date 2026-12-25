# p36k: prices for something that is done for hours: with the masteries that come with it (longrun: at least this level everywhere). At mastery 1 a Gold Bar looks better for Smithing 90 to 99 than a Mithril Platebody, which keeps four fifths of its bars later on
import sys
d = sys.argv[1]; s = open(f'{d}/planner.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("else { const t = Date.now(); this.estimate(st); this.dear_ = Date.now() - t;", "else { const t = Date.now(); this.estimate(this.longrun && !this.mg.length ? this.skilled(st, this.longrun) : st); this.dear_ = Date.now() - t;")
rep("  quote(st = this.start_, far = 3, near = 0.08) {", """  skilled(st, l) { const o = this.copy(st), x = this.X(l); for (let m = 0; m < o.mxp.length; m++) if (o.mxp[m] < x) o.mxp[m] = x; o.cm = undefined; o.ok = 0; this.sync(o); return o }      // the same state with every mastery at level l at least
  quote(st = this.start_, far = 3, near = 0.08) {""")
open(f'{d}/planner.js', 'w').write(s); print('ok')

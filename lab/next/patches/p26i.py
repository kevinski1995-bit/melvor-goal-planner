# p26i.py <js dir with p26h>: dragged: a block that the repair put in for a few pieces does not make up for thousands when something before it changes later on
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("j = at.get(x); if (j === undefined) return null\n    if (B.snap[j + 1][0]", """j = at.get(x)
    if (j === undefined) {      // new or changed in this repair: what it had to bring when it was played for the first time is what it is there for
      if (x.u[0] !== 'have') return null; const i = x.u[1], s = pl.snap[k][1], n = x.u[2] - s.items[i], f = this.asks_.get(x); if (f === undefined) { if (n > 0) this.asks_.set(x, n); return null }
      if (!(n > 2 * f) || this.pulled_.has(x) || !(this.fairly(pl, s, i, n - f) > 1800)) return null; const y = pl.genes[k] = { ...x, u: ['have', i, s.items[i] + f] }; this.asks_.set(y, f); this.pulled_.add(y); return null
    }
    if (B.snap[j + 1][0]""")
sub("pulled = this.pulled_; this.pulled_ = new Set();", "pulled = this.pulled_, asks = this.asks_; this.pulled_ = new Set(); this.asks_ = new Map();")
sub("this.pulled_ = pulled;", "this.pulled_ = pulled; this.asks_ = asks;")
open(D+'/planner.js','w').write(s)

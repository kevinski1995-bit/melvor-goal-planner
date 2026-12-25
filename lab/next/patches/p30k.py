# p30k.py <js folder>: a purchase of slots that is good enough by the full count must be good enough by the lenient count, too. With the lenient count (half a slot less) another block was the first to ask, which needs one slot more: the purchase then lacked one of its ten spare slots, and a rest of a plan that needs FEWER places than the whole one bought 11 slots more (90 min)
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
r("const R = this.room(pl), r = this.raw_, asked = l =>","const R = this.room(pl), r = this.raw_, ok = new Set(), asked = l =>")
r("z = asked(this.placing(pl, R)); return z && this.give > 0 && !asked(this.placing(pl, R.map((x, k) => x > 0 ? Math.max(1, Math.ceil(r[k] - 1e-6 - this.give)) : 0))) ? null : z","z = asked(this.placing(pl, R, ok)); return z && this.give > 0 && !asked(this.placing(pl, R.map((x, k) => x > 0 ? Math.max(1, Math.ceil(r[k] - 1e-6 - this.give)) : 0), ok)) ? null : z")
r("  placing(pl, R) {\n","  placing(pl, R, ok) {      // ok: purchases that are big enough. What is enough by the full count is enough by the lenient one, too, where another block may be the first to ask\n")
r("if (j >= 0 && (b >= n || b >= ask && spent(k))) { j = -1; continue }","if (j >= 0 && (ok.has(j) || b >= n || b >= ask && spent(k))) { ok.add(j); j = -1; continue }")
open(f,'w').write(s)

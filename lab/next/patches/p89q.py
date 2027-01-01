#!/usr/bin/env python3
"""p89q.py <js folder>: 135: an extra equipment set for 10M GP stays in plans that do not need it (any more)"""
import sys
D=sys.argv[1]; p=D+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""  /* What is bought although no step gets faster by it or asks for it: gloves that nobody wears afterwards""","""  /* One more set of equipment takes up to fourteen things out of the bank, for 10M GP. It gets into a plan that needs many more slots, and stays there when two slots for a tenth of the price would do: 8 of 12 stored plans were just as long
     without it. So the plan without it counts as soon as it is not noticeably longer (a thousandth: 10M GP are worth more than that). Looked at again when the plan has become 2 % shorter */
  setfree(p, secs = 1) {
    const own = new Set(this.goal.own || []), M = this.setfree_ ||= new WeakMap(), due = this.due; for (const z of this.goal.buy || []) own.add(Array.isArray(z) ? z[0] : z); if (!(p.snap.length > p.genes.length)) return p
    for (const x of p.genes.filter(x => x.k === 'buy' && this.more.includes(x.g) && this.T.boosts[x.g].gp > 0 && !own.has(x.g) && !(p.T > 0.98 * M.get(x)))) {
      const k = p.genes.indexOf(x), q = this.clone(p); q.genes = p.genes.filter(y => y !== x); this.due = Date.now() + 1000 * secs; let ok = false
      try { ok = this.repair(q, 1.001 * p.T, k, 60) && !q.genes.some(y => y.k === 'buy' && y.g === x.g) && this.score(q) < this.score(p) + 1e-3 * p.T } finally { this.due = due } if (ok) p = q; else M.set(x, p.T)
    } return p
  }
  /* What is bought although no step gets faster by it or asks for it: gloves that nobody wears afterwards""")
r("""    const end = Date.now() + 1000 * secs, B = this.T.boosts, M = this.useful_ ||= new WeakSet(), N = p.genes.length,""","""    p = this.setfree(p, secs); const end = Date.now() + 1000 * secs, B = this.T.boosts, M = this.useful_ ||= new WeakSet(), N = p.genes.length,""")
r("""    const end = Date.now() + 1000 * secs, no = new Set(), stat = this.exceeded = { from: p.T, tried: 0, ok: 0 }; p = this.goldlast(p, end); const less = L => {""","""    const end = Date.now() + 1000 * secs, no = new Set(), stat = this.exceeded = { from: p.T, tried: 0, ok: 0 }; p = this.goldlast(this.setfree(p, Math.min(2, secs)), end); const less = L => {""")
open(p,'w').write(s)

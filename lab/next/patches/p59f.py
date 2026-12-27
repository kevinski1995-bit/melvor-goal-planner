#!/usr/bin/env python3
"""p59f.py <js folder>: harness: an easy step that goes on without its tablets when they have run out only cost and brought what was really used up (extras_, combos_); and several steps are tried one after the other before all choices are worked out again (wear)"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:140]); s=s.replace(a,b)
# extras_: the present choice of a step that goes on without what has run out
r("    const go = z => {\n      if (z.wear && at !== 'magic'",
  "    const s1 = p.snap[j + 1][1], used = q => Math.max(0, s.items[q] - s1.items[q]) / D, cur = x.c || 0; if (x.e && had) for (const [q, y] of had) had.set(q, Math.min(y, Math.max(0, s1.xp[q] - s.xp[q])))      // (a step that goes on without what has run out: only what it really used and brought counts for it)\n    const go = z => {\n      if (z.wear && at !== 'magic'")
r("for (const q of r.neg) if (q !== r.fd) w += -r.iq[q] * this.price_(p, cost, r.it[q], -r.iq[q] * D1)\n      const t = D1 * w - this.gainBy(cost, cost.xp, this.sides(r, D1, own), had) + this.ulock(s, [...this.vars[n].reqs,",
  "const spare = x.e && n === cur; for (const q of r.neg) if (q !== r.fd) { const v = spare ? Math.min(-r.iq[q], used(r.it[q])) : -r.iq[q]; w += v * this.price_(p, cost, r.it[q], v * D1) }\n      const t = D1 * w - this.gainBy(cost, cost.xp, spare ? had : this.sides(r, D1, own), had) + this.ulock(s, [...this.vars[n].reqs,")
# combos_
r("const lv = Math.max(0, ...c.tabs.map(z => this.X(z[2]))) - s.xp[this.SUM] - room, t = D1 * w - this.gainBy(cost, price, this.sides(r, D1, own), had)",
  "const lv = Math.max(0, ...c.tabs.map(z => this.X(z[2]))) - s.xp[this.SUM] - room, t = D1 * w - this.gainBy(cost, price, spare ? had : this.sides(r, D1, own), had)")
r("let w = 1 + (r.need > 0 ? r.need * this.cf : 0); for (const z of r.neg) if (z !== r.fd) w += -r.iq[z] * this.price_(p, cost, r.it[z], -r.iq[z] * D1); const lv",
  "let w = 1 + (r.need > 0 ? r.need * this.cf : 0); const spare = x.e && n === (x.c || 0); for (const z of r.neg) if (z !== r.fd) { const v = spare ? Math.min(-r.iq[z], used(r.it[z])) : -r.iq[z]; w += v * this.price_(p, cost, r.it[z], v * D1) } const lv")
r("room = cost.room.get(this.SUM) || 0; let v0 = this.worth(a, r0, x.u), v1 = 0\n",
  "room = cost.room.get(this.SUM) || 0; let v0 = this.worth(a, r0, x.u), v1 = 0; const s1 = p.snap[k + 1][1], used = i => Math.max(0, s.items[i] - s1.items[i]) / D; if (x.e) for (const [q, y] of had) had.set(q, Math.min(y, Math.max(0, s1.xp[q] - s.xp[q])))\n")
# wear: the best choice of every step, tried one after the other
r("L.sort((a, b) => b[0] - a[0]); if (!L.length) break; const [, x, c] = L[0]; p = put(p, p.genes.indexOf(x), x, c) || p\n      } return p }",
  "L.sort((a, b) => b[0] - a[0]); if (!L.length) break; let won = 0; for (const [, x, c] of L.slice(0, 8)) { if (Date.now() > end || won && !some(p)) break; const k = p.genes.indexOf(x); if (k < 0) continue; if (won) this.look(p, k); const q = put(p, k, x, c); if (q) { p = q; won++ } }\n      } return p }")
open(p,'w').write(s); print('p59f ok')

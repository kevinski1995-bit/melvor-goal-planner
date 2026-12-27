#!/usr/bin/env python3
"""p59e.py <js folder>: what a tablet costs (costs): its material only comes at the price of a sale as far as the plan has it left over at its end; the rest has to be made. Before, 50 daggers for 25 tablets counted as twice what they sell for (half a second a tablet
instead of 26), and fights with such tablets looked hours shorter than they are"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
r("const sx = o.xp.get(this.SUM) || 0; for (const a of this.T.acts) if (a.skill === this.SUM && a.out.length) { const r = this.at(this.ctx(st, a, 0, []), st), i = a.out[0][0], q = this.item(r, i); if (q > 0) o.tab.set(i, Math.min(o.tab.get(i) ?? BIG, Math.max(0, work(a, r) - r.xp * sx) / q)) } return o",
  "const sx = o.xp.get(this.SUM) || 0, end = p.snap[p.genes.length], left = i => end ? Math.max(0, end[1].items[i] - (this.keep[i] < 1e17 ? this.keep[i] : 0)) : 0, stuff = (i, n) => { const c = this.mat[i] ? Math.min(this.unit(i), this.mat[i] * g) : this.unit(i); if (this.mat[i] || !(c > 0)) return c; const f = Math.min(1, left(i) / Math.max(1e-9, n)); return f > 0 ? f * Math.min(c, 1.2 * this.sell[i] * g) + (1 - f) * c : c }      // (material for a thousand tablets: what is left over at the end of the plan only costs what it would have been sold for, the rest has to be made)\n    for (const a of this.T.acts) if (a.skill === this.SUM && a.out.length) { const r = this.at(this.ctx(st, a, 0, []), st), i = a.out[0][0], q = this.item(r, i); if (!(q > 0)) continue; let w = 1; for (const z of r.neg) w -= r.iq[z] * stuff(r.it[z], -1000 * r.iq[z] / q); o.tab.set(i, Math.min(o.tab.get(i) ?? BIG, Math.max(0, w - r.xp * sx) / q)) } return o")
open(p,'w').write(s); print('p59e ok')

# p39n.py <js dir>: what gloves cost is missing from the income (no money method with gloves that eat up all it earns); a money block goes on without gloves when a pack costs more than it brings; estimate() without the money of a skill that is given up (renounce)
import sys
D = sys.argv[1]
def rep(f, a, b, n=1):
    p = D + '/' + f; s = open(p).read(); assert s.count(a) == n, (f, s.count(a), a[:60]); open(p, 'w').write(s.replace(a, b))
rep('planner.js', "let c = dear.get(i); if (c) return c; dear.set(i, c = [(from.get(i) || []).length ? 1e15 : this.unit(i), 0]); if (d > 7) return c;",
 "let c = dear.get(i); if (c) return c; if (this.glove.has(i)) { dear.set(i, c = [0, this.glovePrice(st, i) / this.glove.get(i)[2]]); return c } dear.set(i, c = [(from.get(i) || []).length ? 1e15 : this.unit(i), 0]); if (d > 7) return c;")
rep('planner.js', "if (z.f > 0 && w / z.f < cg) { cg = w / z.f; hot = true }", "if (z.f > 0 && w / z.f < cg && (this.barred === undefined || z.a.skill !== this.barred)) { cg = w / z.f; hot = true }")
rep('planner.js', "case 'glove': return ins(Array.from({ length: this.packs_(pl, k, what) }, () => ({ k: 'glove', i: what })));",
 "case 'glove': { const x = g[k]; if (x.k === 'do' && x.u[0] === 'gp' && !x.e && x.a !== 'AGI' && !this.packpays(st, x, what)) { g[k] = { ...x, e: 1 }; return k } return ins(Array.from({ length: this.packs_(pl, k, what) }, () => ({ k: 'glove', i: what }))) }")
rep('planner.js', "  /* how many packs block k still needs:", """  /* does a pack of gloves i bring more than it costs in block x, which works for money? (Mithril with Mining Gloves at Mining 45: 186'000 GP an hour for 192'000 GP of gloves; every pack asked for more money, and that for more packs) */
  packpays(st, x, i) {
    const a = this.tier(st, x.a), c = a.combos && a.combos[x.c || 0]; if (!c || !c.gl) return true; const n = c.name.replace(/\\+[A-Za-z]+_Gloves$/, ''), j = a.combos.findIndex(y => !y.gl && y.name === n); if (j < 0) return true
    const net = v => { const r = this.rec(st, a, v, this.gearFor(st, a, v, x.u)); if (!r) return null; let f = this.value(r), q = 0; for (const y of r.neg) if (r.it[y] === i) q -= r.iq[y]; else if (!this.glove.has(r.it[y])) f += r.iq[y] * this.unit(r.it[y]) / Math.max(this.cg, 1e-12); return [f, q] }, p = net(x.c || 0), q = net(j)
    return !p || !q || !(p[1] > 0) || (p[0] - q[0]) * this.glove.get(i)[2] / p[1] > this.glovePrice(st, i)
  }
  /* how many packs block k still needs:""")
rep('search.js', "this.slims = false; this.barred = ", "this.slims = false; const T0 = this.tariffs_, P0 = this.priced(); this.tariffs_ = []; this.barred = ")
rep('search.js', "finally { this.barred = undefined; this.part = null;", "finally { this.barred = undefined; this.tariffs_ = T0; this.priced(P0); this.part = null;")

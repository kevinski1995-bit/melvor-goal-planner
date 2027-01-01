# p91m.py <js folder>: 166: the ways to GP: fights that need much food were left out before anything was worked out (quick), and three styles of one monster took the places of others
import sys
d=sys.argv[1]
def patch(f, L):
    p=d+'/'+f; s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('planner.js',[
 (" for (const z of by.values()) { z.sort((x, y) => y[0] - x[0]); let n = 0;",
  """
    if (t === 'gp' && by.get(0)) {      // the best style of every monster first; and the three that bring the most when food and runes are not counted: with the prices of the start a fight that eats much looks poor, and later it is the best by far (Black Dragon: 3.2M an hour)
      const z = by.get(0).sort((x, y) => y[0] - x[0]), seen = new Set(), rest = [], first = z.filter(y => { const m = this.named(y[1]); if (seen.has(m)) { rest.push(y); return false } seen.add(m); return true }), G = new Map(); for (const a of L) { if (a.tasks !== undefined) continue; const v = this.quick(S, a, 2), m = this.named(a), y = G.get(m); if (v > 0 && !(y && y[0] >= v)) G.set(m, [v, a]) }
      const top = [...G.values()].sort((x, y) => y[0] - x[0]).slice(0, 12); let n = 0; for (const [v, a] of top) { if (n > 2 || v < 0.3 * top[0][0]) break; n += put(a) } const was = new Set(l.map(z => z[0])); let m = 0; for (const [v, a] of first.concat(rest)) { if (was.has(a)) continue; if (m > 2 && v < NEAR * first[0][0] || (m += put(a)) >= few) break } return l
    }
    for (const z of by.values()) { z.sort((x, y) => y[0] - x[0]); let n = 0;"""),
 ("t += n * (tk * (1 + p.use + e * this.cf) + 3);","t += n * (tk * (money === 2 ? 1 : 1 + p.use + e * this.cf) + 3);"),
 ("c.push([t + this.clutter(st, z, d) +","c.push([t + this.clutter(st, z, d, of && of[0] === 'gp') +"),
 ("const a = this.choose(st, l, amt - this.funds(st), null, true), y = this.wares.length ?","const a = this.choose(st, l, amt - this.funds(st), null, true, ['gp', 0]), y = this.wares.length ?"),
 ("  clutter(st, z, t) {","  clutter(st, z, t, sold = false) {      // sold: the loot is what the money comes from, it is gone again at once (Black Dragon was left for WOMAN because of places for its hides and bones that no plan ever buys)"),
 ("return c > 1 ? this.crowds(st, z[0], t) * c : 0","return c > 1 ? this.crowds(st, z[0], t, sold) * c : 0"),
 ("  crowds(st, a, t) { let n = 0; for (const [i, q] of this.brings(a)) { const x = st.items[i], h = x + q * t;","  crowds(st, a, t, sold = false) { let n = 0; for (const [i, q] of this.brings(a)) { if (sold && this.sell[i] > 0) continue; const x = st.items[i], h = x + q * t;"),
 ("let l = this.justly(pl, st, this.src(st, 'gp'), amt - this.funds(st), (a, r) => this.value(r), ['gp', 0, 1]); if (x.k === 'item')","let l = this.justly(pl, st, this.payways(st, amt - this.funds(st)), amt - this.funds(st), (a, r) => this.value(r), ['gp', 0, 1]); if (x.k === 'item')"),
 ("  src(st, t, w) { const S = this.src_,","""  /* The ways to money for a plan that is put together: where hours of it are missing, with the prices of that state. Those of the start are off by half for a fight that eats a lot */
  payways(st, more) { const l = this.src(st, 'gp'); return this.fresh_ && more * Math.min(...l.map(y => y[1] > 0 ? y[1] : BIG)) > 7200 ? this.during(st, () => this.src(st, 'gp')) : l }
  src(st, t, w) { const S = this.src_,"""),
])
if len(sys.argv) > 2: patch('planner.js',[("return this.fresh_ && more *","return (this.fresh_ || this.ondate_) && more *")]); patch('search.js',[
 ("const make = () => this.plan(g.map(x => ({ ...x }))), a = make(), ok = this.repair(a, limit, 0, fixes);","const make = () => this.plan(g.map(x => ({ ...x }))), a = make(); this.ondate_ = true; let ok = false; try { ok = this.repair(a, limit, 0, fixes) } finally { this.ondate_ = false }"),
])
print('ok')

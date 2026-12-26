import sys
d=sys.argv[1]
def patch(f, reps):
    p=f'{d}/{f}'; s=open(p).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('search.js',[
 # fights: in the order of time, and what did not help once is not looked at again (the gear only gets better)
 ("for (const k of g.map((x, k) => k).filter(k => g[k].k === 'do' && dur(k) > 1.5e-4 * p.T).sort((a, b) => dur(b) - dur(a)).slice(0, 320)) { this.lacking(p, k, add); if (Date.now() > S.until) yield }",
  "const war = k => g[k].a !== 'AGI' && this.act(g[k].a).kind === 'combat', vain = new Map(), rows = g.map((x, k) => k).filter(k => g[k].k === 'do' && dur(k) > 1.5e-4 * p.T).sort((a, b) => dur(b) - dur(a)).slice(0, 320); for (const k of [...rows.filter(k => !war(k)), ...rows.filter(k => war(k) && dur(k) > 7e-4 * p.T).slice(0, 60).sort((a, b) => a - b)]) { this.lacking(p, k, add, vain); if (Date.now() > S.until) yield }"),
 ("  lacking(p, k, add) {","  lacking(p, k, add, vain = null) {"),
 ("v = val(eq); if (!(v > 0)) return\n      for (let n = 0; n < T.eq.length; n++) { const e = T.eq[n]; if (has.has(n) || st.items[e.i] >= 1 - 1e-9 || e.atype && e.atype !== at) continue;",
  "v = val(eq); if (!(v > 0)) return\n      const id = at + '|' + x.u[0] + (x.u[0] === 'xp' ? x.u[1] : ''), no = vain ? vain.get(id) || vain.set(id, new Set()).get(id) : null      // (what did not help an earlier fight of this kind will not help this one)\n      for (let n = 0; n < T.eq.length; n++) { const e = T.eq[n]; if (has.has(n) || no && no.has(n) || st.items[e.i] >= 1 - 1e-9 || e.atype && e.atype !== at) continue;"),
 ("const z = val([...eq, n].sort((x, y) => x - y), up || lv); if (z > v * 1.001) add('i' + e.i, { i: e.i }, k, D * (1 - v / z)) } return",
  "const z = val([...eq, n].sort((x, y) => x - y), up || lv); if (z > v * 1.001) add('i' + e.i, { i: e.i }, k, D * (1 - v / z)); else if (no && !up) no.add(n) } return"),
 # with the quicker look at fights that the other passes use
 ("val = (l, lv_ = lv) => { const r = this.fight(st, a, lv_, l, undefined, this.finite, x.c); return typeof r === 'string' ? 0 : ","val = (l, lv_ = lv) => { const r = this.bouted(st, a, lv_, l, l.join(), this.finite, x.c || 0); return !r ? 0 : "),
 ("go = v => [this.fight(st, a, lv, eq, undefined, this.finite, v), v], ok = z => typeof z[0] !== 'string';","go = v => [this.bouted(st, a, lv, eq, eq.join(), this.finite, v, 2), v], ok = z => z[0];"),
 # the way through the fights of things that have a price is only worked out where it could change the verdict
 ("const w = o.o === undefined ? this.fitted_(p, W, k, gpc, o.i, memo) : this.uproute(p, W, k, gpc, o.o, memo);",
  "let w = o.o === undefined ? this.fitted_(p, W, k, gpc, o.i, memo) : this.uproute(p, W, k, gpc, o.o, memo); if (w && o.o === undefined && w.cost > 900 && w.cost > 0.4 * save && 0.12 * w.cost < save) { this.netto = true; try { const y = this.fitted_(p, W, k, gpc, o.i, net); if (y && y.cost < w.cost) w = y } finally { this.netto = false } }"),
 ("const memo = new Map(), gpc = Math.min(this.cg, this.costs(p, k).gp);","const memo = new Map(), net = new Map(), gpc = Math.min(this.cg, this.costs(p, k).gp);"),
 # five moments first, then the ones around the best
 ("for (const f of [0.012, 0.03, 0.055, 0.085, 0.12, 0.16, 0.21, 0.27, 0.31, 0.35, 0.39, 0.43, 0.52, 0.64, 0.78]) { const k = p.snap.findIndex(y => y[0] >= f * p.T); if (k > 0 && k < N && !grid.includes(k)) grid.push(k) }",
  "for (const f of [0.012, 0.03, 0.055, 0.085, 0.12, 0.16, 0.21, 0.27, 0.31, 0.35, 0.39, 0.43, 0.52, 0.64, 0.78]) { const k = p.snap.findIndex(y => y[0] >= f * p.T); if (k > 0 && k < N && !grid.includes(k)) grid.push(k) } const main = grid.filter((_, n) => n % 3 === 1 || grid.length < 6);"),
 ("    for (const k of grid) {\n      const st = p.snap[k][1]; this.during(st, () => {",
  "    for (const k of [...main, ...grid.filter(k => !main.includes(k))]) {\n      const st = p.snap[k][1], some = main.includes(k) ? l : l.filter(o => o.best && o.best[0] > -0.004 * p.T && Math.abs(grid.indexOf(o.best[1]) - grid.indexOf(k)) < 3).sort((x, y) => y.best[0] - x.best[0]).slice(0, 25); if (!some.length) continue; this.during(st, () => {"),
 ("for (const o of l) { let save = 0; for (const [j, v] of o.at) if (j >= k) save += v;","for (const o of some) { let save = 0; for (const [j, v] of o.at) if (j >= k) save += v;"),
])
patch('core.js',[("this.remade_ = this.quest_ = ","this.remade_ = this.quest_ = this.vista_ = this.menus_ = this.netto = ")])

# p29p.py <js dir>: new fights eat what no later block needs, in parts if one kind is not enough; for the rest they ask for food (gene field fed), and the repair takes the kind that costs least there: what the plan would cook later anyway costs hardly anything (larder)
import sys
D = sys.argv[1]; F = D + '/planner.js'; s = open(F).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
# 1. dine: a list of blocks
i = s.index("  /* the fight x, new in a plan that is made out of plan B, at time t and state st"); j = s.index("  mends(pl, z) {", i)
s = s[:i] + """  /* the fight x, new in a plan that is made out of plan B, at time t and state st: as one or more blocks, each with food that no later block of B counts on, or that B makes more of later than it ever needs (left: what fights put in before it leave of that). What is missing then is asked for (fed, see larder) */
  dine(B, t, st, x, left = new Map()) {
    if (x.k !== 'do' || x.f >= 0 || x.a === 'AGI' || this.act(x.a).kind !== 'combat') return [x]; const a = this.act(x.a), T = this.T, r = this.fight(st, a, this.levels(st), this.worn(st), undefined, this.finite, x.c), l = typeof r === 'string' ? 0 : this.left(st, a, r, x.u, 0), D = l > 0 && l < 1e17 ? r.need * l * 1.05 : 0, u = x.u, cap = l > 0 && r.stats ? r.stats.ch : Infinity; if (l > 0 && !(r.need > 0)) return [x]
    let n = 0, b = B.genes.length; while (n < b) { const m = n + b >> 1; if (B.snap[m][0] < t - 1) n = m + 1; else b = m } const e = B.snap[n][1].items, L = []; for (const [i] of T.food) { const q = left.has(i) ? left.get(i) : Math.min(st.items[i], st.items[i] - e[i] + B.snap[B.genes.length][1].items[i]); if (q >= 20) L.push([q * Math.min(this.foodHeal[i], cap), i, q]) } L.sort((y, z) => z[0] - y[0]); if (!D) return [L.length ? { ...x, f: L[0][1], fed: 1 } : { ...x, fed: 1 }]
    const at = u[0] === 'have' ? st.items[u[1]] : u[0] === 'xp' ? st.xp[u[1]] : u[0] === 'sec' ? 0 : -1, whole = u[0] === 'have' && T.items[u[1]].startsWith('cleared:'), o = []; let got = 0, from = at
    for (const [h, i, q] of L) {
      if (got + h >= 0.98 * D || at < 0) { left.set(i, q * Math.max(0, 1 - (D - got) / h)); o.push({ ...x, f: i, fed: 1 }); got = D; break } if (o.length >= 5 || h < 0.08 * D) break
      let to = at + (u[u.length > 3 ? 2 : u.length - 1] - at) * (got + h) / D; if (whole) to = Math.floor(to); if (!(to > from + 1e-6)) continue; left.set(i, 0); o.push({ ...x, u: u[0] === 'sec' ? ['sec', u[1], to - from, ...u.slice(3)] : [u[0], u[1], to], f: i, fed: 1 }); from = to; got += h
    } if (got < D) o.push({ ...x, u: u[0] === 'sec' ? ['sec', u[1], u[2] - from, ...u.slice(3)] : u, fed: 1 }); return o
  }
  /* the food of a new fight is used up (e.hp: hitpoints that it still costs): the kind that is had most quickly at this place, or a part of it. What the plan of origin makes later on and never needs is only made earlier (adv: how much of that is used already). true: the list was changed, to be played again from block e.k on */
  larder(pl, e) {
    const B = pl.from, [t, st] = pl.snap[e.k], g = pl.genes[e.k], N = B ? B.genes.length : 0, T = this.T; let n = 0, b = N; while (n < b) { const m = n + b >> 1; if (B.snap[m][0] < t - 1) n = m + 1; else b = m } const old = B && B.snap[n][1].items; let best = null, own = null
    for (const [i] of T.food) {
      if (!(this.unit(i) < 1e16) || this.adv_.get(i) === Infinity) continue; const h = Math.min(this.foodHeal[i], e.cap), q = Math.max(1, e.hp / h * 1.02), free = B ? Math.min(q, B.snap[N][1].items[i] - old[i] - (this.adv_.get(i) || 0)) : 0, l = q <= 2e5 ? [[this.fairly(pl, st, i, q), q, null]] : [], y = free > 0.12 * q ? this.sooner_(pl, st, n, i, free) : null; if (y) l.push([0.2 * y[0], free, y[1]])
      for (const [c, x, a] of l) { const z = [c / x / h, i, x, a]; if (!best || z[0] < best[0]) best = z; if (i === g.f && (!own || z[0] < own[0])) own = z }
    }
    if (!best || !(best[0] < 1e6)) return false; if (own && (g.fed === 2 || own[0] * e.hp <= 1.1 * best[0] * e.hp + 120)) best = own; const [, i, x, a] = best
    if (i === g.f) {      // (fed 2: just changed over to this one, or two kinds would take turns for ever)
      e.what = i; e.amt = x; pl.genes[e.k] = { ...g, fed: 1 }; if (!a) return false; this.adv_.set(i, (this.adv_.get(i) || 0) + x); this.makeup(pl, e); let p = e.k - 1; const at = B.at, l = pl.genes; while (p >= 0 && !at.has(l[p]) && !(l[p].k === 'do' && l[p].a === a.key && l[p].u[0] === 'have' && l[p].u[1] === i)) p--
      if (p >= 0 && !at.has(l[p])) { l[p] = { ...l[p], u: ['have', i, l[p].u[2] + e.amt] }; e.k = p } else l.splice(e.k, 0, this.do(a, ['have', i, st.items[i] + e.amt])); return true
    }
    const y = { ...g, f: i, fed: 2 }, u = g.u, whole = u[0] === 'have' && T.items[u[1]].startsWith('cleared:'), at = u[0] === 'have' ? st.items[u[1]] : u[0] === 'xp' ? st.xp[u[1]] : 0
    if (g.f >= 0 && /^(have|xp|sec)$/.test(u[0])) { const to = whole ? Math.floor(e.got + 1e-6) : e.got; if (to > at + 1e-6 && e.sec > 300) { pl.genes.splice(e.k, 1, { ...g, u: u[0] === 'sec' ? ['sec', u[1], to, ...u.slice(3)] : [u[0], u[1], to] }, u[0] === 'sec' ? { ...y, u: ['sec', u[1], u[2] - to, ...u.slice(3)] } : y); return true } } pl.genes[e.k] = y; return true
  }
  /* the block of plan B behind block n that makes most of food i, brought forward: [seconds for x pieces at st, its action]. null: there is none, or it cannot be done yet */
  sooner_(pl, st, n, i, x) {
    const B = pl.from; let M = B.meals_, w = null; if (!M) { M = B.meals_ = new Map(); B.genes.forEach((z, k) => { if (z.k !== 'do' || z.a === 'AGI') return; const a = B.snap[k][1].items, b = B.snap[k + 1][1].items; for (const [j] of this.T.food) if (b[j] - a[j] > 1) { const l = M.get(j); if (l) l.push([k, b[j] - a[j], z.a]); else M.set(j, [[k, b[j] - a[j], z.a]]) } }) }
    for (const l of M.get(i) || []) if (l[0] >= n && !(w && l[1] <= w[1])) w = l; if (!w) return null; const a = this.tier(st, w[2]); if (a.kind === 'combat' || a.kind === 'course' || !a.reqs.every(q => this.has(st, q))) return null; const r = this.rec(st, a, 0, this.gearFor(st, a, 0, ['have', i, x])), v = r ? this.item(r, i) : 0; if (!(v > 0)) return null
    const t = x / v; let s = t; for (const z of r.neg) { const j = r.it[z], q = -r.iq[z] * t - st.items[j]; if (q > 0 && !this.mat[j]) s += this.fairly(pl, st, j, q) } return [s, a]
  }
""" + s[j:]
# 2. mends: new fights of a fix
rep("pl.genes[n] = this.dine(pl.from, t, st, x) }); return k", "to.push([n, this.dine(pl.from, t, st, x, left)]) }); for (const [n, l] of to.reverse()) pl.genes.splice(n, 1, ...l); return k")
rep("const old = new Set(pl.genes), k = this.mendin(pl, z); if (k === null || k === undefined) return k; const on", "const old = new Set(pl.genes), k = this.mendin(pl, z), to = [], left = new Map(); if (k === null || k === undefined) return k; const on")
# 3. play: the food of such a fight is out
rep("else if (a.dung !== undefined || a.event) this.won.set(g.a + '|' + ci, r.wear || r.worn)", "else { if (g.fed && this.close && r.need > 0 && !(g.f >= 0 && st.items[g.f] >= 0.5)) { const l = this.left(st, a, r, u, sec), e = new Short(k, 'item', g.f >= 0 ? g.f : T.food[0][0], 1); if (l > 1 && l < 1e17) { e.hp = r.need * Math.min(l, HORIZON); e.cap = r.stats ? r.stats.ch : Infinity; e.sec = sec; e.got = u[0] === 'have' ? st.items[u[1]] : u[0] === 'xp' ? st.xp[u[1]] : sec; e.amt = e.hp / Math.min(this.foodHeal[g.f] || 1, e.cap); throw e } } if (a.dung !== undefined || a.event) this.won.set(g.a + '|' + ci, r.wear || r.worn) }")
rep("this.pulled_ = new Set(); this.clad_ = new Set();", "this.pulled_ = new Set(); this.clad_ = new Set(); const adv = this.adv_; this.adv_ = new Map();")
rep("this.pulled_ = pulled; this.asks_ = asks;", "this.pulled_ = pulled; this.adv_ = adv; this.asks_ = asks;")
rep("if (this.foodHeal[i] && g[k] && g[k].k === 'do' && /combat|thieving/", "if (this.foodHeal[i] && g[k] && g[k].k === 'do' && !g[k].fed && /combat|thieving/")
# 4. repair: which kind
rep("if (e.pts && this.told_(pl)) this.marrow(pl, e); e.raw = e.amt;", "if (e.pts && this.told_(pl)) this.marrow(pl, e); if (e.hp && this.larder(pl, e)) { k = e.k; continue } e.raw = e.amt;")
rep("        if (k !== null && pack && pack.k === 'glove' && e.kind !== 'glove') k = this.rowed(pl, e.k, k, pack, asker)", "        if (k === null && e.hp && asker && asker.fed && this.adv_.get(e.what) !== Infinity) { this.adv_.set(e.what, Infinity); pl.genes[e.k] = { ...asker, f: undefined }; k = e.k; continue }      // (nobody makes that food any more: another kind)\n        if (k !== null && pack && pack.k === 'glove' && e.kind !== 'glove') k = this.rowed(pl, e.k, k, pack, asker)")
open(F, 'w').write(s)
F = D + '/search.js'; s = open(F).read()
rep("q.genes.splice(k, 0, ...this.errands(o.best[2]).map(x => x.k === 'do' ? this.dine(p, p.snap[k][0], p.snap[k][1], x) : x))", "const left = new Map(); q.genes.splice(k, 0, ...this.errands(o.best[2]).flatMap(x => this.dine(p, p.snap[k][0], p.snap[k][1], x, left)))")
open(F, 'w').write(s)

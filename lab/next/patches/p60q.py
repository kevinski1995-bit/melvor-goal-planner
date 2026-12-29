#!/usr/bin/env python3
"""p60p.py <js dir>: every step for money takes the fastest way that is really open at that moment (kko, 29.12. 15:48 CET: "check if thieving is really the best way to get gp").
1. earners: the rates of the state itself (gear, masteries, pools), not those of the first state with about the same levels
2. src gp: the fixed list of the estimate only for what is still locked, with what it brings when it opens
3. quickpay: a step is done only when all candidates were looked at; the candidates are ranked by how long the step really takes with them
4. gloves with charges in a step for money only when they bring more than they cost, also those that lie there
5. betimes: no crash with a plan of one block"""
import sys
d=sys.argv[1]
def edit(f,l):
    s=open(d+'/'+f).read()
    for a,b,*n in l:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:110]); s=s.replace(a,b)
    open(d+'/'+f,'w').write(s)
edit('planner.js',[
 # 9: a piece of training that works for money may use the tablets, potions and gloves of its variant from the stock
 ("  hide(s, end = false, g = null, open = false) { const eats = g && this.mayeat(g), o =",
  "  /* tablets, potions and gloves of a block of training of which a piece works for money (tap, vend): they were made for that training, and the piece is still a part of it. Without them all of them had to be made a second time (4.5 h of sharks for 42'000 GP) */\n  trappings(g) { if (!g || g.k !== 'do' || !g.c || g.a === 'AGI' || g.u[0] !== 'sec' || g.u[1] !== 1 || g.u.length !== 5) return null; const a = this.act(g.a), z = a.combos && a.combos[g.c]; return a.kind !== 'combat' && a.kind !== 'course' && z ? this.supplies(a, g.c) : null }\n  hide(s, end = false, g = null, open = false) { const eats = g && this.mayeat(g), own = this.trappings(g), o ="),
 ("!(end && this.gItem[i]) && !(open && eats && eats.has(i))) {","!(end && this.gItem[i]) && !(open && eats && eats.has(i)) && !(own && own.includes(i))) {"),
 # 2
 ("const o = t === 'gp' ? this.barred === undefined ? S.gp.concat(l, this.earners(st)) : S.gp.concat(l, this.earners(st)).filter(z => z[0].kind === 'combat' || z[0].skill !== this.barred) :",
  "const o = t === 'gp' ? this.barred === undefined ? this.gpways(st, l) : this.gpways(st, l).filter(z => z[0].kind === 'combat' || z[0].skill !== this.barred) :"),
 ("  /* what the shipped plans use for the same thing: name of the action",
  """  /* The ways to GP at st: fights (l), what can be done now with the rates of st itself (earners), and what is locked with what it brings on the day it opens. The fixed list of the estimate belongs to one state for the whole plan, in a long one with
     the gear and the masteries of a later time (Man with 586k an hour in the first minute of a new game): from it only the names of what opens soonest and could be better than the best of now */
  gpways(st, l) {
    const O = this.earners(st), o = l.concat(O); let b = BIG; for (const z of o) if (z[1] > 0 && z[1] < b && z[2].every(q => this.has(st, q))) b = z[1]
    const L = []; for (const z of this.src_.gp) if (z[1] < b && z[1] > 0 && !z[2].every(q => this.has(st, q))) { const u = this.ulock(st, z[2]); if (u < 1e12) L.push([u, z]) } L.sort((x, y) => x[0] - y[0]); let n = 0
    for (const [, z] of L) {
      if (!(z[1] < 0.97 * b)) continue; if (++n > 12) break; const s = this.copy(st), a = z[0]; s.cm = undefined; for (const [k, i, x] of z[2]) if (k === 0) { if (s.xp[i] < x) s.xp[i] = x } else if (k === 1 && s.mxp[i] < x) s.mxp[i] = x
      const v = O.net(this.rec(s, a, 0, a.kind === 'thieving' ? this.gearFor(s, a, 0, ['gp', 0, 1]) : NOGEAR)), c = v > 0 ? 1 / v : BIG; if (c < 0.97 * b) { b = c; o.push([a, c, z[2]]) }
    } return o
  }
  /* what the shipped plans use for the same thing: name of the action"""),
 # 1
 ("m < 91 ? 3 : 4).join(''); let O = M.get(key); if (O) return O; if (M.size > 300)","m < 91 ? 3 : 4).join(''); let O = M.get(key); if (O) return this.earnt(st, O); if (M.size > 300)"),
 ("let b = 0, c = -1; a.combos.forEach((x, i) => { if (!x.reqs.every(z => this.has(st, z))) return; const v = net(this.rec(st, a, i, gear)); if (v > b) { b = v; c = i } }); if (c >= 0) { O.push([a, 1 / b, [], c]); cg = Math.min(cg, 1 / b) } } }",
  "let b = 0, c = -1; const look = i => { const v = net(this.rec(st, a, i, gear)); if (v > b) { b = v; c = i } return v }; if (rnd) for (const [, i] of y.top) look(i); else { const W = []; a.combos.forEach((x, i) => { if (!x.reqs.every(z => this.has(st, z))) return; const v = look(i); if (v > 0) W.push([v, i]) }); y.top = W.sort((p, q) => q[0] - p[0]).slice(0, 12) } if (c >= 0) { O.push([a, 1 / b, [], c]); cg = Math.min(cg, 1 / b) } } } O.net = net; O.at = this.finger(st)"),
 ("for (const [, a, gear] of L) { let b = 0,","for (const y of L) { const [, a, gear] = y; let b = 0,"),
 # the price of GP inside earners: of this state, not of the whole plan (in a long one the estimate says 1'012'000 GP an hour from the first minute on, so food was bought for GP that nobody had, and every thief who eats seemed to lose money)
 ("dear.set(i, c = [(from.get(i) || []).length ? 1e15 : this.unit(i), 0]); if (d > 7) return c; let b = c[0]; const way","const far = (from.get(i) || []).length ? 1e15 : this.unit(i); dear.set(i, c = [far, 0]); if (d > 7) return c; let b = this.mat[i] || this.shop.has(i) && this.shop.get(i)[3].every(z => this.has(st, z)) ? BIG : far; const way"),
 # the food that can be had at st, not only the six that are the cheapest at the time of the estimate
 ("{ let b = BIG; for (const [i, h] of T.food.filter(z => this.unit(z[0]) < 1e15).sort((x, y) => this.unit(x[0]) / x[1] - this.unit(y[0]) / y[1]).slice(0, 6)) { const y = need(i), v = (y[0] + y[1] * cg) / h; if (v < b) { b = v; meal[0] = y[0] / h; meal[1] = y[1] / h } } }",
  "{ let b = BIG, n = 0; for (const [i, h] of T.food.filter(z => this.unit(z[0]) < 1e15).sort((x, y) => this.unit(x[0]) / x[1] - this.unit(y[0]) / y[1])) { const y = need(i), v = (y[0] + y[1] * cg) / h; if (!(v < 1e9)) continue; if (v < b) { b = v; meal[0] = y[0] / h; meal[1] = y[1] / h } if (++n > 5) break } if (b === BIG) { meal[0] = 1e9; meal[1] = 0 } }"),
 ("const A = []; dear = new Map(); for (const q of this.keys) { const a = this.tier(st, q); if (a.kind === 'combat' || !ok(a)) continue; const v = net(this.rec(st, a, 0, NOGEAR)); if (v > 0) A.push([v, a]) } A.sort((x, y) => y[0] - x[0]);",
  "const A = [], W0 = []; dear = new Map(); for (const q of this.keys) { const a = this.tier(st, q); if (a.kind === 'combat' || !ok(a)) continue; const r = this.rec(st, a, 0, NOGEAR); if (!r) continue; if (r.neg.length || r.hurt > 0) W0.push([a, r]); else { const v = this.value(r); if (v > 0) A.push([v, a]) } } { let v = 0; for (const z of A) if (z[0] > v) v = z[0]; if (v > 0) cg = 1 / v } for (const [a, r] of W0) { const v = net(r); if (v > 0) A.push([v, a]) } A.sort((x, y) => y[0] - x[0]); if (A.length) cg = 1 / A[0][0];"),
 ("    M.set(key, O); return O\n  }\n  bundles(i)",
  """    M.set(key, O); return O
  }
  /* what the rates of the ways to GP hang on besides the levels: gear, masteries, pools. A number that is hardly ever the same by chance */
  finger(st) { let h = 0; const x = st.xp, m = st.mxp, q = st.pool; for (let n = 0; n < x.length; n++) h = h * 1.0000371 + x[n]; for (let n = 0; n < m.length; n++) if (m[n] > 0) h = h * 1.0000371 + m[n]; if (q) for (let n = 0; n < q.length; n++) h = h * 1.0000371 + q[n]; return h + '|' + this.worn(st).k }
  /* The list O belongs to all states with about the same levels. The rates of st itself, with its gear, its masteries and what its pools give (a new game after 23 h: Man with 191k an hour, as at 10 h, instead of Golbin with 313k, for which the clothes of a
     thief had come in between) */
  earnt(st, O) {
    const at = this.finger(st); if (O.at === at) return O; const w = this.earnt_; if (w && w.O === O && w.at === at) return w.l; const u = ['gp', 0, 1], l = []; for (const z of O) {
      const a = this.tier(st, z[0].key); let b = 0, c = -1; for (const i of z[3] > 0 ? [z[3], 0] : [0]) { if (!a.combos[i] || !a.combos[i].reqs.every(q => this.has(st, q))) continue; const v = O.net(this.rec(st, a, i, this.gearFor(st, a, i, u))); if (v > b) { b = v; c = i } } if (c >= 0) l.push([a, 1 / b, [], c])
    } l.tabs = O.tabs; l.net = O.net; this.earnt_ = { O, at, l }; return l
  }
  bundles(i)"""),
 # 4
 ("  /* how many packs block k still needs:",
  """  /* does variant c of action a in a step for money (u) wear gloves with charges that cost more than they bring? Charges that lie there are worth as much as new ones: they stay for a step that needs them */
  wasteful(st, a, c, u) { const z = a.combos && a.combos[c]; if (!z || !z.gl || !this.earns(u)) return false; const i = z.use.find(j => this.glove.has(j)); return i !== undefined && !this.packpays(st, { a: a.key, c, u }, i) }
  /* how many packs block k still needs:"""),
])
edit('search.js',[
 # 5
 ("        const x = p.genes[k]; if (x.k !== 'buy' || B[x.g].kind === 'auto'","        const x = p.genes[k]; if (!x || x.k !== 'buy' || B[x.g].kind === 'auto'"),
 ("if (this.lease || !(p.snap.length > p.genes.length)) return p\n    for (let k = 0; k < p.genes.length && Date.now() < end; k++) {\n      const x = p.genes[k], [t, st] = p.snap[k], d = p.snap[k + 1][0] - t; if (t > 3600 * hours) break;",
  "if (this.lease || !(p.snap.length > p.genes.length)) return p; const due = this.due; this.due = Math.min(due || Infinity, end + 1000); try { p = this.gloveless(p, 0.15 * secs)\n    for (let k = 0; k < p.genes.length && Date.now() < end; k++) {\n      const x = p.genes[k], [t, st] = p.snap[k], d = p.snap[k + 1][0] - t; if (t > 3600 * hours) break;"), # 4
 ("const c = R.next() < 0.6 ? this.combo(p, k) : R.int(a.combos.length); if (c === x.c) return null; h[k]","const c = R.next() < 0.6 ? this.combo(p, k) : R.int(a.combos.length); if (c === x.c || this.wasteful(p.snap[k][1], a, c, x.u)) return null; h[k]"),
 ("    a.combos.forEach((c, n) => { const r = this.rec(s, a, n, gr), v = this.worth(a, r, x.u); if (!n)","    a.combos.forEach((c, n) => { if (c.gl && this.wasteful(s, a, n, x.u)) return; const r = this.rec(s, a, n, gr), v = this.worth(a, r, x.u); if (!n)"),
 # 3
 ("D = this.swift_ ||= new WeakSet(), from = this.fore","D = this.swift_ ||= new WeakMap(), top = 1.003 * p.T, from = this.fore"),
 ("  /* Steps for money in the first hours, which the player sees next: the action that has the money there soonest, as long as the whole plan takes no more than `more` seconds longer with it.","  /* Steps for money in the first hours, which the player sees next: the action that has the money there soonest, as long as the whole plan takes no more than `more` seconds longer with it, or no more than what the step saves (all of them together 0.3 % of the plan: the rest is laid out for the old step, and the search goes on from here)."),
 ("""if (x.k !== 'do' || x.u[0] !== 'gp' || d < 300 || t < from || D.has(x)) continue; D.add(x)
      const l = this.during(st, () => this.src(st, 'gp', 0).filter(z => z[1] > 0 && z[2].every(q => this.has(st, q))).sort((a, b) => a[1] - b[1]).slice(0, 60).map(z => this.do(z, x.u))), seen = new Set(); let low = d, T = p.T, best = null
      for (const y of l) {
        if (seen.has(y.a) || y.a === x.a && (y.c || 0) === (x.c || 0)) continue; seen.add(y.a); if (seen.size > 5 || Date.now() > end) break; const q = this.clone(p); q.genes = p.genes.map(g => g === x ? y : g); stat.tried++; if (!this.repair(q, p.T + more, k, 40)) continue""",
  """if (x.k !== 'do' || x.u[0] !== 'gp' || d < 300 || t < from) continue; let o = D.get(x); if (o && (Math.abs(o.t - t) > 1800 || Math.abs(o.d - d) > 0.15 * d)) o = null; if (!o) D.set(x, o = { t, d, seen: new Set(), n: 0, end: false }); if (o.end) continue
      // the ways that are open now, by how long this very step takes with them, with all that is learned on the way
      const seen = o.seen, l = o.l ||= this.during(st, () => { const m = new Set([this.named(this.act(x.a)) + (x.c || 0)]), c = []; for (const z of this.src(st, 'gp', 0).filter(z => z[1] > 0 && z[2].every(q => this.has(st, q))).sort((a, b) => a[1] - b[1])) { const w = this.named(z[0]); if (m.has(w) || m.has(w + (z[3] || 0))) continue; m.add(w); c.push(z); if (c.length > 11) break } return c.map(z => { const y = this.do(z, x.u); return [this.stint(st, t, y, k) ?? d * z[1] / Math.max(1e-12, c[0][1]), y] }) }).filter(z => z[0] < 1.03 * d).sort((a, b) => a[0] - b[0]).slice(0, 5)
      let low = d, T = p.T, best = null; o.end = true; const less = this.unsold(p, k); for (const [e0, y0] of l) {
        if (seen.has(y0)) continue; if (Date.now() > end) { o.end = false; break } seen.add(y0); let y, q = null; for (const M of less.size ? [less, null] : [null]) { y = { ...y0 }; q = this.clone(p); q.genes = p.genes.map(g => g === x ? y : M && M.has(g) ? M.get(g) : g).filter(g => g); stat.tried++; if (this.repair(q, Math.max(p.T + more, Math.min(top, p.T + 1.5 * (d - e0))), k, 40)) break; q = null } if (!q) { if (Date.now() > end) { seen.delete(y0); o.end = false; break } continue }"""),
 ("if (e < 0.97 * low || e < 1.03 * low && q.T < T) { low = e; T = q.T; best = [q, y, i] }\n      } if (best) { p = best[0]; D.add(best[1]); k = best[2]; stat.n++ }\n    } stat.to = p.T; return p",
  "if (e < 0.97 * low || e < 1.03 * low && q.T < T) { low = e; T = q.T; best = [q, y, i] }\n      } if (best) { p = best[0]; o.t = p.snap[best[2]][0]; o.d = low; D.set(best[1], o); k = best[2]; stat.n++ }\n    } } finally { this.due = due } stat.to = p.T; return p"),
 ("  /* The quickest way to the money for slots until n are bought: a goal of its own",
  """  /* No step for money wears gloves with charges that cost more than they bring (a million and a half GP for fifteen pairs of Thieving Gloves, to earn 1'186'000 GP with them): it goes without, and the pairs are not bought nor the GP for them earned.
     The same is tried with every other step that has such gloves, and kept when the plan gets shorter: four hours of Marauder for sixteen pairs, to have a rare find of Golbin Chief two hours sooner. The usual moves change the gloves or the money, never both */
  gloveless(p, secs = 0.4) {
    const end = Date.now() + 1000 * secs, D = this.worn_out ||= new WeakSet(), stat = this.gloveless_ ||= { n: 0, s: 0, tried: 0 }; if (!(p.snap.length > p.genes.length)) return p
    const plain = (p, k) => { const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI' || !x.c || D.has(x)) return null; const a = this.tier(p.snap[k][1], x.a); if (a.kind === 'combat' || a.kind === 'course' || !a.combos[x.c].gl) return null; const z = a.combos[x.c], i = z.use.find(j => this.glove.has(j)), n = z.name.replace(/\\+[A-Za-z]+_Gloves$/, ''), c = a.combos.findIndex(y => !y.gl && y.name === n); return c >= 0 ? [k, i, c, this.earns(x.u) ? this.wasteful(p.snap[k][1], a, x.c, x.u) ? 1 : 2 : 0] : null }
    const less = (p, l, may) => {      // plan p with the steps l like that
      const S = p.snap, g = p.genes, M = new Map(), cut = new Map(); let from = Infinity; for (const [k, i, c] of l) {
        const x = g[k]; M.set(x, { ...x, c, e: undefined }); from = Math.min(from, k); let packs = Math.round((S[k][1].items[i] - S[k + 1][1].items[i]) / this.glove.get(i)[2]); for (let m = k - 1; m >= 0 && packs > 0; m--) {
          const y = g[m]; if (y.k !== 'glove' || y.i !== i || M.has(y)) continue; M.set(y, null); packs--; from = Math.min(from, m); let v = this.funds(S[m][1]) - this.funds(S[m + 1][1]); for (let j = m - 1; j >= 0 && v > 1; j--) { const w = g[j]; if (w.k !== 'do' || w.u[0] !== 'gp') continue; const f = w.u[2] - this.funds(S[j][1]) - (cut.get(w) || 0), t = Math.min(v, f); if (t > 0) { cut.set(w, (cut.get(w) || 0) + t); v -= t; from = Math.min(from, j) } } } }
      for (const [w, v] of cut) { const x = M.get(w) || w; M.set(w, w.u[2] - v > this.funds(S[g.indexOf(w)][1]) + 1 ? { ...x, u: ['gp', w.u[1], w.u[2] - v, ...w.u.slice(3)] } : null) }
      const q = this.clone(p); q.genes = g.map(x => M.has(x) ? M.get(x) : x).filter(x => x); stat.tried++; if (!this.repair(q, p.T + may, from, 40)) return null; stat.n++; stat.s += p.T - q.T; return q
    }
    const all = () => p.genes.map((x, k) => plain(p, k)).filter(z => z), L = (a, b) => p.snap[b[0] + 1][0] - p.snap[b[0]][0] - p.snap[a[0] + 1][0] + p.snap[a[0]][0]; let B = all().filter(z => z[3] === 1), q = null
    if (B.length) { for (const [k] of B) D.add(p.genes[k]); q = less(p, B, 60); if (!q && B.length > 1) for (const z of B.sort(L).slice(0, 3)) if (q = less(p, [z], 60)) break; if (q) p = q }
    while (Date.now() < end) { B = all().filter(z => !z[3]).sort(L); if (!B.length) break; D.add(p.genes[B[0][0]]); q = less(p, [B[0]], -1); if (q) p = q } return p
  }
  /* What step k for money brings is sold only when the money is needed: until then a step that asks for some of the same (5'878 Raw Fanfish) counts it, too. With another way to money it needs that much less, or three hours of fish were caught for
     nobody. Step -> the smaller one, null: none */
  unsold(p, k) {
    const M = new Map(), S = p.snap, a = S[k][1], b = S[k + 1][1]; for (const [i] of this.brings(this.act(p.genes[k].a))) { const q = Math.min(b.items[i] - a.items[i], b.free[i] - a.free[i]); if (!(q > 1)) continue; for (let m = k + 1; m < p.genes.length && S[m][1].free[i] > 0.5 * q; m++) { const g = p.genes[m]; if (g.k !== 'do' || g.u[0] !== 'have' || g.u[1] !== i) continue; const n = g.u[2] - Math.min(q, S[m][1].free[i]); M.set(g, n > 1e-3 ? { ...g, u: ['have', i, n, ...g.u.slice(3)] } : null) } } return M
  }
  /* seconds that block y takes from state st at time t when it is played alone, null: something is missing for it */
  stint(st, t, y, k) { const s = this.copy(st), pre = this.pre_; this.pre_ = null; try { return this.play(s, t, { ...y }, k, Infinity, null) - t } catch (e) { if (!(e instanceof Short)) throw e; return null } finally { this.pre_ = pre } }
  /* The quickest way to the money for slots until n are bought: a goal of its own"""),
])
edit('core.js',[('      this.swift_ = this.paying_ = this.fore =','      this.earnt_ = this.gloveless_ = this.worn_out = this.swift_ = this.paying_ = this.fore =')])
print('p60q ok')

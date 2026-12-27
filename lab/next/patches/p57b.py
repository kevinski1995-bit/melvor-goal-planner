#!/usr/bin/env python3
"""p57b.py <js dir>: obstacles that hurt are torn down behind the last lap (strip), obstacles that help a long step are built before it (pave), a step for money that nobody needs in the end is for the experience (serves), another action also for a share of a long step (instead, assay)"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# --- costs: the full price of a GP and what is left over
r("st = p.snap[k][1], room = new Map(), o = { gp: g, room,","st = p.snap[k][1], room = new Map(), o = { gp: g, full: g0, over: over > 0 && over < Infinity ? over : 0, room,")
# --- serves: money steps
r("no.has(x) || p.snap[k + 1][0] - p.snap[k][0] < 60) continue; const s = u[0] === 'xp' ? u[1] : u[0] === 'sec' && !u[1] && u[3] === 'xp' ? u[4] : -1; if (s < 0) continue; no.add(x)\n",
"""no.has(x) || p.snap[k + 1][0] - p.snap[k][0] < 60) continue
      if (u[0] !== 'goal' && this.earns(u)) {      // for money, but some of it is never spent: it is there for the experience, as far as the goal wants that
        no.add(x); const s = this.act(x.a).skill, a = p.snap[k], b = p.snap[k + 1], top = G[s]; if (this.act(x.a).kind === 'combat' || !(top > 0) || !(b[1].xp[s] > a[1].xp[s] + 1) || b[1].xp[s] > top + 1) continue; if (!low) { low = new Float64Array(p.genes.length + 2).fill(Infinity); for (let n = p.genes.length; n >= 0; n--) low[n] = Math.min(low[n + 1], this.funds(p.snap[n][1]) - (this.goal.gp || 0)) }
        if (!(low[k + 1] > 0.15 * (this.funds(b[1]) - this.funds(a[1])))) continue; const y = { ...x, u: ['xp', s, b[1].xp[s]] }, q = this.clone(p); q.genes[k] = y; let ok = false; try { this.simulate(q, k, p.T + 6); ok = q.T <= p.T + 5 } catch (e) { if (!(e instanceof Short)) throw e } if (ok) { p = q; no.add(y) } continue
      }
      const s = u[0] === 'xp' ? u[1] : u[0] === 'sec' && !u[1] && u[3] === 'xp' ? u[4] : -1; if (s < 0) continue; no.add(x)
""")
r("if (!(p.snap.length > p.genes.length)) return p; const G = this.gXp, no = this.aimed_ ||= new WeakSet()\n","if (!(p.snap.length > p.genes.length)) return p; const G = this.gXp, no = this.aimed_ ||= new WeakSet(); let low = null\n")
# --- instead: the GP apart from the rest, and a share of the step as far as they are left over
r("/* What the other actions for the same end would cost in place of block k, dearest saving first: [seconds saved, action, variant]. All in all: the time, the materials, and less what comes out on the side (GP, and experience that later steps train for) */",
"""/* What the other actions for the same end would cost in place of block k, dearest saving first: [seconds saved, action, variant, share]. All in all: the time, the materials, and less what comes out on the side (GP, and experience that later steps train for).
     GP that are left over at the end are lost for nothing: another action that brings less of them takes the place of so much of the step (its last share) that just those are lost */""")
r("if (!money) { f -= r.gp * cost.gp; for (let z = 0; z < r.n; z++) if (r.iq[z] > 0 && r.it[z] !== w[1]) f -= r.iq[z] * this.sell[r.it[z]] * cost.gp } return [v, f, r] }",
  "let m = 0; if (!money) { m = r.gp; for (let z = 0; z < r.n; z++) if (r.iq[z] > 0 && r.it[z] !== w[1]) m += r.iq[z] * this.sell[r.it[z]] } return [v, f, r, m] }")
r("const t = D * z0[0] / z[0], n = t * z[1] - this.gainBy(cost, cost.xp, side(z[2], q, t), had) + this.ulock(s, q.reqs.filter(y => y[0] === 2)); if (n < 1e15 && !(best && best[0] >= c0 - n)) best = [c0 - n, b.key, c] } if (best) l.push(best)",
  "const t = D * z0[0] / z[0], lost = D * z0[3] - t * z[3], part = lost > cost.over && cost.over > 0 ? cost.over / lost : 1, ul = this.ulock(s, q.reqs.filter(y => y[0] === 2)), n = t * z[1] - this.gainBy(cost, cost.xp, side(z[2], q, t), had); if (!(n < 1e15) || !(ul < 1e15)) continue\n        for (const y of part < 1 ? [1, part] : [1]) { if (y < 0.08) continue; const x = y * lost, w = y * (c0 - n) - ul - (x > 0 ? cost.full * (Math.max(0, x - cost.over) + 0.05 * Math.min(x, cost.over)) : x * cost.gp); if (!(best && best[0] >= w)) best = [w, b.key, c, y] } } if (best) l.push(best)")
# --- assay: a share
r("for (const [n, key, c] of this.instead(p, k).slice(0, 4)) if (n > -0.05 * D) L.push([n, x, key, c]) } L.sort((a, b) => b[0] - a[0])\n      for (const [, x, key, c] of L) {",
  "for (const [n, key, c, f] of this.instead(p, k).slice(0, 4)) if (n > -0.05 * D) L.push([n, x, key, c, f]) } L.sort((a, b) => b[0] - a[0])\n      for (const [, x, key, c, part] of L) {")
r("q = this.clone(p), z = { ...y, a: key, c }; q.genes = p.genes.slice(); q.genes[k] = z; this.glance(p, k); if (this.repair(q, p.T - 1, k, 15) && this.score(q) < this.score(p) - 1)",
  "q = this.clone(p), z = { ...y, a: key, c }; q.genes = p.genes.slice(); let k0 = k; if (part < 1) { const u = x.u, a0 = p.snap[k][1], D = dur(k); k0 = this.blend(p, q.genes, k, z, part, D); const j = q.genes.indexOf(z) - 1; if (u[0] === 'xp') q.genes[j] = { ...x, u: ['xp', u[1], a0.xp[u[1]] + (1 - part) * (u[2] - a0.xp[u[1]]), ...u.slice(3)] } } else q.genes[k] = z; this.glance(p, k); if (this.repair(q, p.T - 1, k0, 15) && this.score(q) < this.score(p) - 1)")
# --- swayed, strip, pave
r("  /* Blocks for money stand in a row with what they pay for,",
"""  /* Seconds the steps from block k to block n would be shorter by if obstacle g stood there (on) or did not: at the rates they would have, nothing else changed */
  swayed(p, k, n, g, on, least = 600) {
    let w = 0; for (let j = k; j < n; j++) {
      const x = p.genes[j], D = p.snap[j + 1][0] - p.snap[j][0]; if (x.k !== 'do' || x.a === 'AGI' || D < least) continue; const s = p.snap[j][1], z = this.copy(s); if (on) { this.build(z, g); z.own[g] = 1; z.cm = undefined; z.ok = 0 } else { z.bt[g] &= 127; this.relink(z) } this.sync(z)      // (as if the places before it were filled)
      const a = this.act(x.a), c = x.c || 0, pay = s => { let r; if (a.kind === 'combat') { const eq = this.worn(s); r = this.fight(s, a, this.levels(s), eq, eq.join(','), OPEN, c); if (typeof r === 'string') return 0 } else { const t = this.tier(s, x.a); r = this.rec(s, t, c, this.gearFor(s, t, c, x.u)) } return r ? this.worth(a, r, x.u) / (1 + (r.need > 0 ? r.need * this.cf : 0)) : 0 }, v0 = pay(s), v1 = pay(z); if (v0 > 0 && v1 > 0) w += D * (1 - v0 / v1)      // (with the time for the food)
    } return w
  }
  /* An obstacle that takes more from what comes next than it gives (Heat Trap: a tenth of the damage, Tree Balance: 4 % of the experience) is torn down when its last lap for a long time is run. done: the laps that were looked at */
  demolish(p, secs, done = new WeakSet()) {
    const T = this.T, end = Date.now() + 1000 * secs, leash = this.leash, lap = x => x.k === 'do' && x.a === 'AGI'; this.leash = 0
    try { for (const x of p.genes.filter(x => lap(x) && !done.has(x))) {
      if (Date.now() > end) break; done.add(x); const k = p.genes.indexOf(x) + 1; if (!k) continue; let n = k; while (n < p.genes.length && !lap(p.genes[n])) n++; if (p.snap[n][0] - p.snap[k][0] < 3600) continue; const s = p.snap[k][1], L = []
      for (const q of Object.keys(T.obst)) { const g = T.obst[q].find(g => s.bt[g] & 128); if (g === undefined || p.genes.slice(k, n).some(y => y.k === 'raze' && +y.q === +q)) continue; const w = this.swayed(p, k, n, g, false); if (w > 60) L.push([w, +q]) }
      for (const [, q] of L.sort((a, b) => b[0] - a[0])) { const j = p.genes.indexOf(x) + 1, z = this.clone(p); z.genes.splice(j, 0, { k: 'raze', q }); if (this.repair(z, p.T - 1, j, 60) && this.score(z) < this.score(p) - 1) p = z }
    } } finally { this.leash = leash } return p
  }
  /* Obstacles that help with something long are worth training Agility for before it, not at some time: Rooftop Run in front of sixty hours of Thieving. What it costs (laps that a goal wants anyway only come sooner) shows in the repaired plan. tried: obstacle and step */
  pave(p, secs, tried = new Map()) {
    const T = this.T, end = Date.now() + 1000 * secs, leash = this.leash, B = T.boosts, dur = k => p.snap[k + 1][0] - p.snap[k][0], near = 0.004; this.leash = 0
    try { const O = p.genes.map((x, k) => k).filter(k => { const x = p.genes[k]; return x.k === 'do' && x.a !== 'AGI' && dur(k) > Math.max(3600, 0.004 * p.T) }).sort((a, b) => dur(b) - dur(a)).slice(0, 12), L = []
      for (const k of O) { if (Date.now() > end) break; const s = p.snap[k][1]; for (const q of Object.keys(T.obst)) { let n = k + 1; while (n < p.genes.length && !(p.genes[n].k === 'buy' && T.obst[q].includes(p.genes[n].g))) n++; for (const g of T.obst[q]) { if (s.bt[g] & 128 || !B[g].ok) continue; const M = tried.get(p.genes[k]) || new Set(); if (M.has(g)) continue; const b = this.bill(s, g), w0 = this.swayed(p, k, k + 1, g, true, 0); if (w0 < 60) { M.add(g); tried.set(p.genes[k], M); continue } const w = w0 + this.swayed(p, k + 1, n, g, true, 1800), c = b.gp * this.costs(p, k).gp + b.cost.reduce((t, [i, m]) => t + (s.items[i] < m ? Math.min(this.now(s, i, m - s.items[i]), this.mat[i] ? (m - s.items[i]) * this.mat[i] * this.cg : BIG) : 0), 0); if (w > 0.5 * c) L.push([w - c, p.genes[k], g]) } } }
      for (const [, x, g] of L.sort((a, b) => b[0] - a[0]).slice(0, 12)) { if (Date.now() > end) break; const M = tried.get(x) || new Set(); if (M.has(g)) continue; M.add(g); tried.set(x, M); const k = p.genes.indexOf(x); if (k < 0) continue; const z = this.clone(p); z.genes.splice(k, 0, { k: 'buy', g }); let y = this.repair(z, p.T * 1.05, k, 200) ? z : null; if (this.pavelog) this.pavelog([(p.snap[k][0] / 3600).toFixed(0) + "h", B[g].key, y ? ((y.T - p.T) / 60).toFixed(1) : JSON.stringify(this.why).slice(0, 80)]); if (y && y.T < p.T * (1 + near) && !(this.score(y) < this.score(p) - 1)) y = this.excess(y, 1.5); if (y && this.score(y) < this.score(p) - 1) p = y }
    } finally { this.leash = leash } return p
  }
  /* Blocks for money stand in a row with what they pay for,""")
# --- grind
r("assay: [8, (p, s) => this.assay(p, s, S.assayed ||= new WeakMap())],","assay: [8, (p, s) => this.assay(this.lengthy(p) ? this.serves(p) : p, s, S.assayed ||= new WeakMap())], ...this.AGI >= 0 && best.genes.some(x => x.k === 'do' && x.a === 'AGI') ? { strip: [5, (p, s) => this.demolish(p, s, S.razed ||= new WeakSet())], pave: [8, (p, s) => this.pave(p, s, S.paved ||= new Map())] } : {},")
r("...this.T.step ? ['clearing'] : [], 'assay', ","...this.T.step ? ['clearing'] : [], 'assay', 'strip', ...this.lengthy(best) ? ['pave'] : [], ")
open(f,'w').write(s); print('ok')

# --- planner: a plan of origin that was changed since is none (larder: "undefined (reading '1')", seen once in a running game)
f=sys.argv[1]+'/planner.js'; s=open(f).read()
r("  larder(pl, e) {\n    const B = pl.from, [t, s0]","  larder(pl, e) {\n    const B = pl.from && pl.from.snap.length > pl.from.genes.length ? pl.from : null, [t, s0]")
open(f,'w').write(s); print('ok planner')

# p57n: a step for the marks of a familiar is looked at like any other long step (instead, assay): marks fall at the same rate with every action of the skill, so the one that brings what the plan needs anyway is best (three hours of Bread for the marks of the Pig, and later six hours of Fanfish and Shark for the experience)
import sys
d = sys.argv[1]
def rep(f, pairs):
    s = open(d + '/' + f, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:90])
        s = s.replace(a, b)
    open(d + '/' + f, 'w', encoding='utf8').write(s)
rep('search.js', [
 ("w = money ? ['gp', 0, 0] : u[0] === 'have' || u[0] === 'xp' ? u : m[0] === 'have'", "w = money ? ['gp', 0, 0] : u[0] === 'have' || u[0] === 'xp' || u[0] === 'marks' ? u : m[0] === 'have'"),
 ("use = (b, r) => w[0] === 'gp' ? this.value(r) : own >= 0 ?", "use = (b, r) => w[0] === 'gp' ? this.value(r) : w[0] === 'marks' ? this.mark(r, w[1]) : own >= 0 ?"),
])
# the same when the repair looks for marks: with every action the time counts less what its experience is worth (at the price of the best training there is at the moment), as long as that experience is wanted
rep('planner.js', [
 ("if (q > 0) push(S.marks, i, [a, w / q, rq]);", "if (q > 0) push(S.marks, i, [a, w / q, rq, 0, a.skill >= 0 ? this.xpr(a, r, a.skill) / q : 0]);"),
 ("const a = this.choose(st, this.src(st, 'marks', what), amt); return a ? ins([this.do(a, ['marks', what, amt])]) : null }", "const a = this.choose(st, this.marker(st, g, k, this.src(st, 'marks', what), amt), amt); return a ? ins([this.do(a, ['marks', what, amt])]) : null }"),
 ("  /* seconds to get n of item i with what is there now */\n", """  /* Marks fall as often with every action of the skill. So where its experience is wanted anyway, the one that brings the most of it is the cheapest (three hours of Bread for the marks of the Pig, and later six hours of Fanfish for the experience).
     l: sources of marks (their fifth entry: experience for a mark), n: how many there should be, g and k: the steps that follow */
  marker(st, g, k, l, n) {
    const more = Math.max(1, n - st.marks[l.of[1]]), M = new Map(), of = s => { let o = M.get(s); if (o) return o; let x = this.gXp[s] || 0, v = 0; for (let j = k; j < g.length; j++) { const u = g[j].u; if (g[j].k === 'do' && u[0] === 'xp' && u[1] === s && u[2] > x) x = u[2] } x -= st.xp[s]; if (x > 0) { v = BIG; for (const z of this.ready(st, this.src(st, 'xp', s))) if (z[1] < v) v = z[1]; if (!(v < 1e12)) v = 0 } M.set(s, o = [x, v]); return o }
    const o = l.map(z => { if (!(z[4] > 0)) return z; const [x, v] = of(z[0].skill); return v > 0 ? [z[0], Math.max(0.05 * z[1], z[1] - v * Math.min(z[4], x / more)), z[2], z[3]] : z }); o.of = l.of; return o
  }
  /* seconds to get n of item i with what is there now */
"""),
])
# attire: what is worn in a step is chosen anew for every step, with the time that its materials took in this plan
rep('search.js', [
 ("  /* Seconds the steps from block k to block n would be shorter by if obstacle g stood there (on) or did not: at the rates they would have, nothing else changed */\n", """  /* What is worn in a step is chosen for the step alone (w: 0), or also for what its materials cost and what it brings on the side (1), or for mastery (2; planner.js fit). For a short step whose material took days that matters far more than its own minutes: the last levels of the Farming Potion took an hour and
     four and a half thousand Snape Grass, two days of thieving, and the crown that spares a third of them lay in the bank. The move that tries it (look) comes to the long steps only. So every step is reckoned with each of the ways to dress, time and material at the prices of this plan; all that gain are changed at once,
     and if that does not do, one half after the other, and so on. vain: steps that were looked at */
  attire(p, secs, vain = new WeakMap()) {
    const end = Date.now() + 1000 * secs, leash = this.leash, L = []; this.leash = 0
    try { p.genes.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI' || vain.has(x)) return; const b = this.act(x.a), D = p.snap[k + 1][0] - p.snap[k][0]; if (b.kind === 'combat' || !b.gear || !b.gear.length || !(D > 1)) return; vain.set(x, 1)
      const s = p.snap[k][1], a = this.tier(s, x.a), c = x.c || 0, m = this.meant(x.u), own = m[0] === 'xp' ? m[1] : -1, seen = new Set(), old = this.garb; let v0 = 0, y0 = 0, had = null, best = null; this.glance(p, k); const cost = this.costs(p, k)
      for (const w of [x.w || 0, 0, 1, 2, 3]) {
        if (w === 2 && !(m[0] === 'xp' && a.m >= 0)) continue; this.garb = w; let g; try { g = this.gearFor(s, a, c, x.u) } finally { this.garb = old } const id = g.map(z => z[0]).sort().join(); if (seen.has(id)) continue; seen.add(id); const r = this.at(this.ctx(s, a, c, g), s), v = r ? this.worth(a, r, x.u) : 0; if (!(v > 0)) { if (!v0) return; continue }
        v0 ||= v; const t = D * v0 / v, side = this.sides(r, t, own); if (a.skill !== own && r.xp > 0) side.set(a.skill, (side.get(a.skill) || 0) + r.xp * t); had ||= side; let f = 1 + (r.need > 0 ? r.need * this.cf : 0), gp = r.gp; for (let z = 0; z < r.n; z++) if (r.iq[z] > 0) gp += r.iq[z] * this.sell[r.it[z]]; else if (r.iq[z] < 0 && z !== r.fd) f -= r.iq[z] * this.price_(p, cost, r.it[z], -r.iq[z] * t)
        const y = t * f - this.gainBy(cost, cost.xp, side, had) - (this.earns(x.u) ? 0 : gp * t * cost.gp); if (!best) { y0 = y; best = [0, x, w] } else if (y0 - y > best[0]) best = [y0 - y, x, w]
      } if (best && best[0] > 5) L.push(best)
    }); L.sort((a, b) => b[0] - a[0]); const tries = L.length ? [L] : []
      while (tries.length && Date.now() < end) { const l = tries.shift(), M = new Map(l.map(([, x, w]) => [x, w])), h = p.genes.slice(); let k0 = -1; h.forEach((x, k) => { if (!M.has(x)) return; if (k0 < 0) k0 = k; const { w: _, ...y } = x, w = M.get(x), z = h[k] = w ? { ...y, w } : y; vain.set(z, 1) }); if (k0 < 0) continue
        let q = this.clone(p); q.genes = h; if (!this.repair(q, p.T * 1.02, k0, 60)) { if (l.length > 1) { const n = l.length >> 1; tries.push(l.slice(0, n), l.slice(n)) } continue } const w = l.reduce((t, z) => t + z[0], 0); if (w > 60) q = this.excess(q, Math.min(3, Math.max(0.5, (end - Date.now()) / 1000))); if (this.attlog) this.attlog(l.length, 'hope', (w / 60).toFixed(1), 'got', ((p.T - q.T) / 60).toFixed(1)); if (this.score(q) < this.score(p) - 1) p = q; else if (l.length > 1) { const n = l.length >> 1; tries.push(l.slice(0, n), l.slice(n)) } }
    } finally { this.leash = leash; this.look(p) } return p
  }
  /* Seconds the steps from block k to block n would be shorter by if obstacle g stood there (on) or did not: at the rates they would have, nothing else changed */
"""),
 ("tarry: [8, (p, s) => this.tarry(p, s)],", "tarry: [8, (p, s) => this.tarry(p, s)], attire: [6, (p, s) => this.attire(p, s, S.dressed ||= new WeakMap())],"),
 ("'assay', 'ripen', 'tarry', 'strip',", "'assay', 'ripen', 'tarry', 'attire', 'strip',"),
])
# outlay: which steps are worth looking at first (tablets, potions, other actions) is not only a matter of the time they take themselves
rep('search.js', [
 ("  /* Summoning is best trained by the way: every tablet", """  /* seconds step k takes together with what its materials took: half an hour of the Farming Potion is two days of Snape Grass */
  outlay(p, k) { const x = p.genes[k], A = p.snap[k], B = p.snap[k + 1]; let t = B[0] - A[0]; if (x.k === 'do' && x.a !== 'AGI' && t > 1) for (const [i] of this.act(x.a).inp || []) { const n = A[1].items[i] - B[1].items[i]; if (n > 0) t += n * Math.min(this.unit(i), 1e5) } return t }
  /* Summoning is best trained by the way: every tablet"""),
 ("return x.k === 'do' && x.a !== 'AGI' && !mine(x) && !past.has(x) && dur(p, k) >= least }).sort((a, b) => dur(p, b) - dur(p, a)).slice(0, 16)", "return x.k === 'do' && x.a !== 'AGI' && !mine(x) && !past.has(x) && this.outlay(p, k) >= least }).sort((a, b) => this.outlay(p, b) - this.outlay(p, a)).slice(0, 16)"),
 ("if (x.k !== 'do' || x.a === 'AGI' || mine(x) || dur(p, k) < least) return; const a = this.act(x.a), M = no.get(x)", "if (x.k !== 'do' || x.a === 'AGI' || mine(x) || this.outlay(p, k) < least) return; const a = this.act(x.a), M = no.get(x)"),
 ("return x.k === 'do' && x.a !== 'AGI' && !vain.has(x) && dur(k) > least }).sort((a, b) => dur(b) - dur(a)).slice(0, 24)", "return x.k === 'do' && x.a !== 'AGI' && !vain.has(x) && this.outlay(p, k) > least }).sort((a, b) => this.outlay(p, b) - this.outlay(p, a)).slice(0, 24)"),
])

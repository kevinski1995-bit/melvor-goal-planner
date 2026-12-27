#!/usr/bin/env python3
"""p57d.py <js dir>: coursework: the course for hours of laps (Heat Trap, Boulder Move), and what stands there afterwards"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""  /* Blocks for money stand in a row with what they pay for, and none of them can be left out alone""","""  /* The course that is best for the laps themselves is not the one that is best for everything else: Heat Trap makes them shorter and takes a tenth of the damage, Boulder Move is worth its bars only with fifty hours of laps in front of it. For hours of laps each place of the course is looked at:
     what else could stand there during them (built in front, or as soon as the laps have paid for it), and what afterwards: the same, the old one again, or nothing. tried: laps and obstacles */
  coursework(p, secs, tried = new Map()) {
    const T = this.T, B = T.boosts, A = this.AGI, end = Date.now() + 1000 * secs, leash = this.leash, lap = x => x.k === 'do' && x.a === 'AGI', dur = k => p.snap[k + 1][0] - p.snap[k][0], near = 0.004; if (!(A >= 0)) return p
    const rate = (s, x) => { const a = this.course, c = x.c || 0, r = this.rec(s, a, c, this.gearFor(s, a, c, x.u)); return r ? this.worth(a, r, x.u) : 0 }, put = (s, g) => { const z = this.copy(s); this.build(z, g); this.sync(z); return z }
    const pay = (g, k) => { const s = p.snap[k][1], b = this.bill(s, g); return b.gp * this.costs(p, k).gp + b.cost.reduce((t, [i, m]) => t + (s.items[i] < m ? Math.min(this.now(s, i, m - s.items[i]), this.mat[i] ? (m - s.items[i]) * this.mat[i] * this.cg : BIG) : 0), 0) }      // (what is there costs nothing here: if it is needed later the repair says so)
    this.leash = 0; try {
      const L = [], O = p.genes.map((x, k) => k).filter(k => lap(p.genes[k]) && dur(k) > Math.max(3600, 0.001 * p.T)).sort((a, b) => dur(b) - dur(a)).slice(0, 8); if (!O.length) return p
      for (const k of O) {
        if (Date.now() > end) break; const x = p.genes[k], M = tried.get(x) || new Set(), s0 = p.snap[k][1]; tried.set(x, M); let full = true
        for (const q of Object.keys(T.obst)) {
          if (!full) break; const on = T.obst[q].find(g => s0.bt[g] & 128); full = on !== undefined      // (a place counts only while all in front of it are filled)
          let n = k + 1, e = k; for (; n < p.genes.length; n++) { const y = p.genes[n]; if (y.k === 'buy' && T.obst[q].includes(y.g) || y.k === 'raze' && +y.q === +q) break; if (lap(y)) e = n } const G = T.obst[q].filter(g => g !== on && B[g].ok && !this.noBuy[g] && !M.has(g) && B[g].reqs.every(r => this.has(s0, r))); if (!G.length) continue
          const l = []; for (let j = k; j <= e; j++) if (lap(p.genes[j]) && dur(j) > 600) { const s = this.copy(p.snap[j][1]); s.xp[A] = (s.xp[A] + p.snap[j + 1][1].xp[A]) / 2; this.sync(s); l.push([j, s, rate(s, p.genes[j])]) }
          for (const g of G) {
            let w = 0; for (const [j, s, v] of l) if (v > 0) { const u = rate(put(s, g), p.genes[j]); w += u > 0 ? dur(j) * (1 - v / u) : -Infinity } if (!(w > 120)) { M.add(g); continue }
            if (e > k) w += this.swayed(p, k + 1, e, g, true); const c = pay(g, k), late = [[n > e + 1 ? this.swayed(p, e + 1, n, g, true, 1800) : 0, null]]; if (on !== undefined && n > e + 1) late.push([this.swayed(p, e + 1, n, on, false, 1800), { k: 'raze', q: +q }], [-pay(on, e + 1), { k: 'buy', g: on }]); late.sort((a, b) => b[0] - a[0])
            const v = w - c + late[0][0]; if (v > -0.5 * w) L.push([v, x, g, p.genes[e], late]); else M.add(g)
          }
        }
      }
      for (const [v, x, g, y, late] of L.sort((a, b) => b[0] - a[0]).slice(0, 12)) {
        if (Date.now() > end) break; const M = tried.get(x); if (M.has(g)) continue; M.add(g); const k = p.genes.indexOf(x), e = p.genes.indexOf(y); if (k < 0 || e < 0) continue; let best = null
        const s = p.snap[k][1], t = p.snap[k + 1][1], miss = 1.03 * this.bill(s, g).gp - s.gp, f = miss > 0 && x.u[0] === 'xp' && t.gp > s.gp ? miss / (t.gp - s.gp) : 1, ways = f < 0.6 ? [f, 0] : [0]      // (the first laps pay for it)
        for (const h of ways) for (const [w, z] of late.slice(0, 2)) {
          if (Date.now() > end || w < late[0][0] - 1800) break; const q = this.clone(p); q.genes = p.genes.slice(); if (z) q.genes.splice(e + 1, 0, { ...z }); q.genes.splice(k, 0, ...h ? [{ ...x, u: ['xp', A, s.xp[A] + h * (t.xp[A] - s.xp[A])] }] : [], { k: 'buy', g })
          let r = this.repair(q, p.T * 1.03, k, 200) ? q : null; if (this.lapslog) this.lapslog([(p.snap[k][0] / 3600).toFixed(0) + 'h', B[g].key, h ? 'after ' + (100 * h).toFixed(0) + '%' : '', z ? z.k : 'stays', 'hoped', (v / 60).toFixed(0), 'min, got', r ? ((p.T - r.T) / 60).toFixed(1) : JSON.stringify(this.why).slice(0, 80)])
          if (r && r.T < p.T * (1 + near) && !(this.score(r) < this.score(best || p) - 1)) r = this.excess(r, 1.5); if (r && this.score(r) < this.score(best || p) - 1) best = r
        } if (best) p = best
      }
    } finally { this.leash = leash } return p
  }
  /* Blocks for money stand in a row with what they pay for, and none of them can be left out alone""")
r("pave: [8, (p, s) => this.pave(p, s, S.paved ||= new Map())]","pave: [8, (p, s) => this.pave(p, s, S.paved ||= new Map())], coursework: [6, (p, s) => this.coursework(p, s, S.coursed ||= new Map())]")
r("...this.lengthy(best) ? ['pave'] : []","...this.lengthy(best) ? ['pave', 'coursework'] : []")
open(f,'w').write(s); print('ok')

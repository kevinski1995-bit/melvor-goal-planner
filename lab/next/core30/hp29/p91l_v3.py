import sys
d=sys.argv[1]
# 165: places of the course that open while the laps are running
p=d+'/search.js'; s=open(p).read()
def r(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:80])
    s=s.replace(old,new)
r("""  /* Blocks for money stand in a row with what they pay for,""","""  /* The higher places of the course open in the middle of the laps (level 70, 80, 90), and nobody asks then what could stand there. For the laps alone it does not pay (a stored plan for Agility has none of it), but with a fight skill among the goals the levels and coins that it takes are there anyway:
     with Raft Building and Ice Jump the way to 99 takes 150 instead of 220 hours. So the laps are cut where the level is reached, and what could stand in the first empty place, or in the one behind it (the repair fills the gap), is tried there, the most promising first; the two best are cleaned
     before they are judged. tried: obstacles, at which length of the plan. least: only laps of such a share of the plan. unclimbed_: there are more, the time was up */
  ascend(p, secs = 3, tried = this.climbed_ ||= new Map(), least = 0.01) {
    const T = this.T, B = T.boosts, A = this.AGI, end = Date.now() + 1000 * secs, leash = this.leash, lap = x => x.k === 'do' && x.a === 'AGI'; this.unclimbed_ = false; if (!(A >= 0) || !(p.snap.length > p.genes.length)) return p
    const asks = g => Math.max(0, ...B[g].reqs.filter(r => r[0] === 0 && r[1] === A).map(r => r[2])), laps = (p, x) => p.genes.reduce((t, y, k) => { if (!lap(y)) return t; const a = p.snap[k][1].xp[A], b = p.snap[k + 1][1].xp[A]; return b > x + 1 ? t + (p.snap[k + 1][0] - p.snap[k][0]) * (a >= x ? 1 : (b - x) / (b - a)) : t }, 0)
    const at = (p, x) => p.genes.findIndex((y, n) => lap(y) && p.snap[n + 1][1].xp[A] > x + 1)
    const put = (p, g, ms) => { const x = asks(g), k = at(p, x); if (k < 0) return null; const l = p.genes.slice(), y = l[k], b = { k: 'buy', g }; if (p.snap[k][1].xp[A] < x - 1) l.splice(k, 1, { ...y, u: ['xp', A, x] }, b, y.u[0] === 'xp' ? y : { ...y, u: ['xp', A, p.snap[k + 1][1].xp[A]] }); else l.splice(k, 0, b); const q = this.clone(p), due = this.due; q.genes = l; this.due = Date.now() + ms; try { return this.repair(q, 1.05 * p.T, k, 300) ? q : null } finally { this.due = due } }
    this.leash = 0; try {
      const places = Object.keys(T.obst).map(Number).sort((a, b) => a - b); for (let round = 0; round < 4; round++) {
        const Z = p.snap[p.genes.length][1], f = places.findIndex(q => !T.obst[q].some(g => Z.bt[g] & 128)); if (f < 0) break; const L = []
        for (const g of places.slice(f, f + 2).flatMap(q => T.obst[q])) {
          if (!B[g].ok || this.noBuy[g] || Math.abs(tried.get(g) / p.T - 1) < 0.03) continue; const x = asks(g), t = laps(p, x); if (!(t > Math.max(3600, least * p.T))) continue; const k = at(p, x), s = this.copy(p.snap[k + 1][1]); s.xp[A] = Math.max(x, (Math.max(x, p.snap[k][1].xp[A]) + s.xp[A]) / 2); for (const o of this.pillars) s.bt[o] &= 127; this.sync(s)
          const rate = s => { const a = this.course, y = p.genes[k], r = this.rec(s, a, y.c || 0, this.gearFor(s, a, y.c || 0, y.u)); return r ? this.xpr(a, r, A) : 0 }, v0 = rate(s), z = this.copy(s); this.build(z, g); for (const q of places) { if (T.obst[q].includes(g)) break; if (!T.obst[q].some(o => z.bt[o] & 128)) { const o = T.obst[q].find(o => B[o].ok && !this.noBuy[o]); if (o !== undefined) this.build(z, o) } } this.sync(z); const v1 = rate(z); if (!(v0 > 0) || !(v1 > v0)) { tried.set(g, p.T); continue }
          const s0 = p.snap[k][1], b = this.bill(s0, g), c = this.costs(p, k), w = t * (1 - v0 / v1), pay = Math.max(0, b.gp - s0.gp) * c.gp + b.cost.reduce((n, [i, m]) => n + (s0.items[i] < m ? Math.min(this.now(s0, i, m - s0.items[i]), this.mat[i] ? (m - s0.items[i]) * this.mat[i] * this.cg : BIG) : 0), 0) + this.ulock(s0, B[g].reqs.filter(r => r[0] !== 0 || r[1] !== A)); if (w > Math.max(600, 0.15 * pay)) L.push([w / (pay + 3600), g, w, pay])
        } if (!L.length) break; L.sort((a, b) => b[0] - a[0]); const ripe = []; let out = false
        for (const [, g, w, pay] of L) { if (Date.now() > end - 400 * secs && ripe.length || Date.now() > end) { out = true; break } tried.set(g, p.T); const t = Date.now(), q = put(p, g, ripe.length || tried.size > 2 ? 1200 : 3000); if (this.climblog) this.climblog(B[g].key, (w / 3600).toFixed(2), (pay / 3600).toFixed(2), q ? ((q.T - p.T) / 3600).toFixed(2) : 'no', Date.now() - t); if (q) ripe.push([this.score(q), q]) } this.unclimbed_ = out; ripe.sort((a, b) => a[0] - b[0]); let best = null
        for (const [c, q] of ripe.slice(0, 2)) { if (best && (Date.now() > end || c > 1.03 * ripe[0][0])) break; let z = this.excess(q, 1); z = this.forgo(z, 1.5, () => {}).p; if (this.score(z) < 1.01 * this.score(p) && !(this.score(z) < this.score(p) - 1)) z = this.omit(z, 1).p; if (this.climblog) this.climblog('  cleaned', ((q.T - p.T) / 3600).toFixed(2), ((z.T - p.T) / 3600).toFixed(2)); if (this.score(z) < this.score(best || p) - 1) best = z } if (!best) break; p = best; if (Date.now() > end) break
      }
    } finally { this.leash = leash } return p
  }
  /* Blocks for money stand in a row with what they pay for,""")
r("""      if (S.forged !== best.genes && left > 0.3 && S.count.forgo""","""      if (S.climbed !== best.genes && left > 0.5 && S.count.forgo && this.AGI >= 0 && thrives('ascend', 0.03, 0.3)) {      // what could stand in the places of the course that open during the laps?
        let p = this.ascend(best, Math.min(3, left)); if (!this.unclimbed_ && t + 1000 * left > Date.now() + 300) p = this.coursework(p, Math.min(2, left - (Date.now() - t) / 1000), S.coursed ||= new Map()); const s = this.score(p); if (s < was - 1e-6) { best = p; S.dry = 0 } if (!this.unclimbed_) S.climbed = best.genes; note('ascend', was, this.score(best), t); if (log && s < was - 1) console.log('   ascend', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); if (Date.now() - t > 5 || s < was - 1e-6) continue
      }
      if (S.forged !== best.genes && left > 0.3 && S.count.forgo""")
r("""{ strip: [5, (p, s) => this.demolish(p, s, S.razed ||= new WeakSet())],""","""{ ascend: [6, (p, s) => this.ascend(p, s)], strip: [5, (p, s) => this.demolish(p, s, S.razed ||= new WeakSet())],""")
open(p,'w').write(s); print('ok')

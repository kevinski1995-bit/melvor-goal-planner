p='/tmp/m17/p91l.py'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
# the state in the middle of the laps behind x and the speed there, for both parts
r("    this.leash = 0; try {\n      const places =","""    const amid_ = (p, k, x) => { const s = this.copy(p.snap[k + 1][1]); s.xp[A] = Math.max(x, (Math.max(x, p.snap[k][1].xp[A]) + s.xp[A]) / 2); for (const o of this.pillars) s.bt[o] &= 127; return this.sync(s), s }, speed = (p, k, s) => { const a = this.course, y = p.genes[k], r = this.rec(s, a, y.c || 0, this.gearFor(s, a, y.c || 0, y.u)); return r ? this.xpr(a, r, A) : 0 }
    const price = (p, k, g) => { const s = p.snap[k][1], b = this.bill(s, g); return Math.max(0, b.gp - s.gp) * this.costs(p, k).gp + b.cost.reduce((n, [i, m]) => n + (s.items[i] < m ? Math.min(this.now(s, i, m - s.items[i]), this.mat[i] ? (m - s.items[i]) * this.mat[i] * this.cg : BIG) : 0), 0) + this.ulock(s, B[g].reqs.filter(r => r[0] !== 0 || r[1] !== A)) }
    this.leash = 0; try {
      const places =""")
r("const k = at(p, x), s = this.copy(p.snap[k + 1][1]); s.xp[A] = Math.max(x, (Math.max(x, p.snap[k][1].xp[A]) + s.xp[A]) / 2); for (const o of this.pillars) s.bt[o] &= 127; this.sync(s)\n          const rate = s => { const a = this.course, y = p.genes[k], r = this.rec(s, a, y.c || 0, this.gearFor(s, a, y.c || 0, y.u)); return r ? this.xpr(a, r, A) : 0 }, v0 = rate(s), z = this.copy(s);","const k = at(p, x), s = amid_(p, k, x), v0 = speed(p, k, s), z = this.copy(s);")
r("this.sync(z); const v1 = rate(z);","this.sync(z); const v1 = speed(p, k, z);")
i=s.find("          const s0 = p.snap[k][1], b = this.bill(s0, g), c = this.costs(p, k), w = t * (1 - v0 / v1), pay = "); j=s.find("; if (w > Math.max(600, 0.15 * pay))",i); assert 0<i<j
s=s[:i]+"          const w = t * (1 - v0 / v1), pay = price(p, k, g)"+s[j:]
r("    } finally { this.leash = leash } return p","""      /* and another obstacle in a place that the plan fills for its laps: the repair took what was cheapest at that moment */
      for (let round = 0; round < 3 && Date.now() < end; round++) {
        const L = []; p.genes.forEach((b, j) => { const q = b.k === 'buy' ? places.find(q => T.obst[q].includes(b.g)) : undefined, x = p.snap[j][1].xp[A]; if (q === undefined || !T.obst[q].some(g => g !== b.g && asks(g) <= x + 1)) return; const t = laps(p, x), k = at(p, x); if (k < j || !(t > Math.max(3600, least * p.T))) return
          const s = amid_(p, k, x), v0 = speed(p, k, s), was = price(p, j, b.g); if (!(v0 > 0)) return
          for (const g of T.obst[q]) { if (g === b.g || !B[g].ok || this.noBuy[g] || asks(g) > x + 1 || Math.abs(tried.get(-g) / p.T - 1) < 0.03) continue; const z = this.copy(s); this.build(z, g); this.sync(z); const v1 = speed(p, k, z), w = v1 > 0 ? t * (1 - v0 / v1) - price(p, j, g) + was : -BIG; if (w > -3600) L.push([w, g, j]); else tried.set(-g, p.T) }
        }); L.sort((a, b) => b[0] - a[0]); let best = null
        for (const [w, g, j] of L.slice(0, 4)) {
          if (Date.now() > end) { this.unclimbed_ = true; break } tried.set(-g, p.T); const t = Date.now(), q = this.clone(p), due = this.due, was = B[p.genes[j].g].key; q.genes = p.genes.slice(); q.genes[j] = { k: 'buy', g }; this.due = t + 1200; let ok = false; try { ok = this.repair(q, 1.03 * p.T, j, 200) } finally { this.due = due }
          let z = q; if (ok) { z = this.excess(q, 0.8); z = this.forgo(z, 0.8, () => {}).p } if (this.climblog) this.climblog('  for ' + was, B[g].key, (w / 3600).toFixed(2), ok ? ((q.T - p.T) / 3600).toFixed(2) + ' ' + ((z.T - p.T) / 3600).toFixed(2) : 'no', Date.now() - t); if (ok && this.score(z) < this.score(best || p) - 1) { best = z; break }
        } if (!best) break; p = best
      }
    } finally { this.leash = leash } return p""")
open(p,'w').write(s)

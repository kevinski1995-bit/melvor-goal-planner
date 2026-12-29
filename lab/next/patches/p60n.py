#!/usr/bin/env python3
"""p60n.py <js dir>: the steps for money of the first hours use the action that brings the money soonest (kko: "immer die schnellste Methode fuer Geld", 23.12. 15:18 and 29.12. 14:51 CET), as long as the plan gets no longer for it"""
import sys
d=sys.argv[1]; f=d+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""  /* The quickest way to the money for slots until n are bought: a goal of its own""","""  /* Steps for money in the first hours, which the player sees next: the action that has the money there soonest, as long as the whole plan takes no more than `more` seconds longer with it. The search often keeps a slower one, since a few minutes
     do not show in a plan of weeks. The likely ones by their prices, each is played */
  quickpay(p, secs = 1, hours = 24, more = 60) {
    const end = Date.now() + 1000 * secs, D = this.swift_ ||= new WeakSet(), from = this.fore ? this.fore[0] - 1 : 0, stat = this.paying_ = { from: p.T, to: p.T, n: 0, tried: 0 }; if (this.lease || !(p.snap.length > p.genes.length)) return p
    for (let k = 0; k < p.genes.length && Date.now() < end; k++) {
      const x = p.genes[k], [t, st] = p.snap[k], d = p.snap[k + 1][0] - t; if (t > 3600 * hours) break; if (x.k !== 'do' || x.u[0] !== 'gp' || d < 300 || t < from || D.has(x)) continue; D.add(x)
      const l = this.during(st, () => this.src(st, 'gp', 0).filter(z => z[1] > 0 && z[2].every(q => this.has(st, q))).sort((a, b) => a[1] - b[1]).slice(0, 60).map(z => this.do(z, x.u))), seen = new Set(); let low = d, T = p.T, best = null
      for (const y of l) {
        if (seen.has(y.a) || y.a === x.a && (y.c || 0) === (x.c || 0)) continue; seen.add(y.a); if (seen.size > 5 || Date.now() > end) break; const q = this.clone(p); q.genes = p.genes.map(g => g === x ? y : g); stat.tried++; if (!this.repair(q, p.T + more, k, 40)) continue
        const i = q.genes.indexOf(y); if (i < 0) continue; const e = q.snap[i + 1][0] - t; if (e < 0.97 * low || e < 1.03 * low && q.T < T) { low = e; T = q.T; best = [q, y, i] }
      } if (best) { p = best[0]; D.add(best[1]); k = best[2]; stat.n++ }
    } stat.to = p.T; return p
  }
  /* The quickest way to the money for slots until n are bought: a goal of its own""")
open(f,'w').write(s)
f=d+'/core.js'; s=open(f).read(); rep('      this.fore = this.fores_ =','      this.swift_ = this.paying_ = this.fore = this.fores_ ='); open(f,'w').write(s); print('p60n ok')

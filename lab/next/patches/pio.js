  /* the skill a fight trains by its style, -1: no fight */
  styleof(x) { const n = x.a.slice(x.a.lastIndexOf(':') + 1), M = this.stances(); if (!/^(combat|dungeon|tasks):/.test(x.a)) return -1; for (const i of Object.keys(M)) if (M[i] === n) return +i; return 19 }
  /* The long fights with other prayers, potions or tablets, most promising first: what the faster kills save, less what the prayer points cost (about 0.05 s each, late in a plan they come from the coins of the fights). One change of a variant at random finds them too rarely.
     What did not help is remembered (this.zeal_) as long as the plan is about as long */
  zeal(p, secs = 3, stat = null) {
    const end = Date.now() + 1000 * secs, { slims, due } = this, old = this.zeal_ ||= new Set(); this.slims = false
    try {
      for (let more = true; more && Date.now() < end;) {
        more = false; const l = [], e = Math.round(40 * Math.log(p.T)); p.genes.forEach((x, k) => {
          const s = x.k === 'do' && x.a !== 'AGI' ? this.styleof(x) : -1, t = s < 0 ? 0 : p.snap[k + 1][0] - p.snap[k][0]; if (!(t > 0.01 * p.T)) return
          const a = this.act(x.a), st = p.snap[k][1], f = c => { const r = this.fight(st, a, undefined, undefined, undefined, null, c); return !r || typeof r === 'string' ? null : r }, r0 = f(x.c || 0), q0 = r0 ? this.xpr(a, r0, s) : 0; if (!(q0 > 0)) return
          for (let c = 0; c < this.vars.length; c++) if (c !== (x.c || 0)) { const r = f(c), q = r ? this.xpr(a, r, s) : 0; if (!(q > q0)) continue; const u = t * q0 / q, g = t - u - 0.05 * Math.max(0, (r.pp || 0) * u - (r0.pp || 0) * t); if (g > 30) l.push({ k, c, g, n: e + x.a + Math.round(st.xp[s] / 1000) + ' ' + (x.c || 0) + ' ' + c }) }
        }); l.sort((x, y) => y.g - x.g)
        for (const z of l) {
          if (Date.now() > end) break; if (old.has(z.n)) continue; old.add(z.n); const q = this.clone(p); q.genes[z.k] = { ...p.genes[z.k], c: z.c }; this.due = Math.min(due || Infinity, end + 500, Date.now() + 1000); if (stat) stat.tried++
          const ok = this.repair(q, p.T + 0.5 * z.g, z.k, 60); this.due = due; const r = ok && q.T > p.T ? this.excess(q, 0.2) : q; if (stat && stat.log) stat.log(z, p, ok ? r : null, q); if (ok && this.score(r) < this.score(p) - 1e-6) { if (stat) stat.ok++; p = r; more = true; break }
        }
      }
    } finally { this.slims = slims; this.due = due }
    return p
  }

  /* Long fights with another monster AND other prayers, potions or tablets at once: each of them alone is often no gain (the strong monster dies slowly without prayers, the weak one hardly gives more with them). Things that are
     not in stock yet count with their price at that time, what would be left over anyway counts nothing. The most promising first, each made to fit */
  pit(p, secs = 4, stat = null) {
    const T = this.T, end = Date.now() + 1000 * secs, { slims, due } = this, old = this.pit_ ||= new Set(), C = T.coins; this.slims = false
    try {
      p = this.bouts(p, 0.002)
      for (let more = true; more && Date.now() < end;) {
        more = false; const N = p.genes.length, l = [], e = Math.round(100 * Math.log(p.T)), left = new Map(), rest = i => { let z = left.get(i); if (!z) { z = new Float64Array(N + 1); let m = Infinity; for (let k = N; k >= 0; k--) z[k] = m = Math.min(m, p.snap[k][1].items[i] || 0); left.set(i, z) } return z }
        const food = new Float64Array(N + 1), bones = new Float64Array(N + 1); let a0 = Infinity, b0 = Infinity; for (let k = N; k >= 0; k--) { const it = p.snap[k][1].items; let s = 0, b = T.pp >= 0 ? it[T.pp] || 0 : 0; for (const [i] of T.food) s += it[i] * this.foodHeal[i]; for (const [i, h] of T.bonepts) if (i !== T.pp) b += it[i] * h; food[k] = a0 = Math.min(a0, s); bones[k] = b0 = Math.min(b0, b) }
        const lastuse = new Map(); for (let n = 0; n < N; n++) for (const i of p.uses[n] || []) lastuse.set(i, n); this.goods(p)
        for (let k = 0; k < N; k++) {
          const x = p.genes[k], s = x.k === 'do' && x.a !== 'AGI' ? this.styleof(x) : -1, t = s < 0 ? 0 : p.snap[k + 1][0] - p.snap[k][0]; if (!(t > Math.max(600, 0.01 * p.T))) continue
          const st = p.snap[k][1], lv = this.levels(st), eq = this.worn(st), ek = eq.k ?? eq.join(), f = (a, c) => { const r = this.fight(st, a, lv, eq, ek, HERE, c); return !r || typeof r === 'string' ? null : r }, a = this.act(x.a), c0 = x.c || 0, r0 = f(a, c0), u0 = x.u, q0 = r0 ? this.worth(a, r0, u0) : 0; if (!(q0 > 0)) continue
          const eats = Math.max(0, food[k + 1]), pts = Math.max(0, bones[k + 1]), coin = r0.n ? this.item(r0, C) : 0, use = new Map(); for (const z of r0.neg || []) use.set(r0.it[z], -r0.iq[z] * t); let priced = false; const was = this.priced()
          const side = (b, r, u) => { let g = 0; for (const [i, n] of this.forgone(a, r0, r, t, u / t, b)) if (i < 0) { if (-1 - i !== (u0[0] === 'xp' ? u0[1] : s)) g += this.eased(p, k, -1 - i, n, true) } else { const o = lastuse.get(i); if (o > k) { const q = n - rest(i)[k + 1]; if (q > 0) g += q * Math.min(1e6, this.ci[i]) } } return g }
          const val = (y, b, c, r) => { const q = this.worth(b, r, u0); if (!(q > 1.02 * q0)) return null; const u = t * q0 / q; let g = t - u - 0.05 * Math.max(0, (r.pp || 0) * u - (r0.pp || 0) * t - pts); if (!(g > 60)) return null; const m = Math.max(0, r.need * u - eats - r0.need * t), w = Math.max(0, coin * t - this.item(r, C) * u - rest(C)[k + 1]); g -= 0.08 * w; if (!(g > 60)) return null
            if (!priced) { this.quote(st); priced = true } g -= m > 0 ? m * this.cf : 0; for (const z of r.neg || []) { const i = r.it[z]; if (i !== T.pp) g -= Math.max(0, -r.iq[z] * u - (use.get(i) || 0) - rest(i)[k + 1]) * this.ci[i] } if (!(g > 60)) return null; g -= side(b, r, u); return g > 60 ? { k, y, c, g } : null }
          const v0 = this.vars[c0], M = this.vars.length, kinds = Array.from({ length: M }, (_, c) => c); if (v0.fam.length) for (let c = 0; c < M; c++) if (!this.vars[c].fam.length) { const n = this.vary(this.vars[c], { fam: v0.fam }); if (n >= M) kinds.push(n) }
          const z = [], full = y => { const b = this.act(y); let l = []; for (const c of kinds) { if (y === x.a && c === c0) continue; const r = f(b, c), v = r && val(y, b, c, r); if (v) l.push(v) } l.sort((a, b) => b.g - a.g); return l }
          const own = full(x.a); z.push(...own.slice(0, 4))
          if (u0[0] === 'xp') {
            const cs = [...new Set([c0, 0, ...own.slice(0, 2).map(v => v.c)])], best = []; let top = []; for (let c = 0; c < this.vars.length; c++) { const r = c === c0 ? r0 : f(a, c); if (r) top.push([this.worth(a, r, u0), c]) } top.sort((a, b) => b[0] - a[0]); for (const [, c] of top.slice(0, 2)) if (!cs.includes(c)) cs.push(c)
            for (const y of this.foes(x.a.slice(x.a.lastIndexOf(':') + 1))) { if (y === x.a) continue; const b = this.act(y); if (b.event || !(b.reqs || []).every(q => this.has(st, q))) continue; let m = 0; for (const c of cs) { const r = f(b, c); if (r) m = Math.max(m, this.worth(b, r, u0)) } if (m > 0.8 * q0) best.push([m, y]) }
            best.sort((a, b) => b[0] - a[0]); for (const [, y] of best.slice(0, 6)) z.push(...full(y).slice(0, 2))
          }
          this.priced(was); z.sort((u, v) => v.g - u.g); for (const b of z.slice(0, 6)) l.push(b)
        }
        l.sort((x, y) => y.g - x.g); if (stat && stat.list) stat.list(l, p)
        for (const z of l) {
          if (Date.now() > end) break; const x = p.genes[z.k], n = e + x.a + Math.round(p.snap[z.k][1].xp[this.styleof(x)] / 1000) + z.y + z.c; if (old.has(n)) continue; old.add(n); const q = this.clone(p); q.genes = p.genes.slice(); if (z.y === x.a) q.genes[z.k] = { ...x, c: z.c }; else q.genes.splice(z.k, 1, ...this.dine(p, p.snap[z.k][0], p.snap[z.k][1], { ...x, a: z.y, c: z.c, f: undefined, fed: undefined }))
          this.due = Math.min(due || Infinity, end + 500, Date.now() + 1500); if (stat) stat.tried++; const ok = this.repair(q, p.T + 0.5 * z.g, z.k, 80); this.due = due; const r = ok && q.T > p.T - 0.5 * z.g ? this.excess(q, 0.3) : q; if (stat && stat.log) stat.log(z, p, ok ? r : null, q)
          if (ok && this.score(r) < this.score(p) - 1e-6) { if (stat) stat.ok++; p = r; more = true; break }
        }
      }
    } finally { this.slims = slims; this.due = due }
    return p
  }

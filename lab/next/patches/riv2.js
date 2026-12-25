  /* the fights of an attack style: [block key, ..] */
  foes(style) { if (!this.foes_) { this.foes_ = {}; for (const k in this.T.tiers) if (/^(combat|dungeon|tasks):/.test(k)) (this.foes_[k.slice(k.lastIndexOf(':') + 1)] ||= []).push(k) } return this.foes_[style] || [] }
  /* Long fights for experience against another monster. The search looks for a monster with the prices of the start, where food is dear, and so it stays with one that hardly hits although food for thousands of hours lies in the bank later on.
     Here every long fight is held against all others of its style at that moment: food that nobody eats until the end costs nothing, slayer coins that stay until the end neither. The most promising first, each made to fit */
  rival(p, secs = 4, stat = null) {
    const T = this.T, H = 3600, end = Date.now() + 1000 * secs, { slims, due } = this, old = this.rival_ ||= new Set(), C = T.coins; this.slims = false
    try {
      p = this.bouts(p)
      for (let more = true; more && Date.now() < end;) {
        more = false; const N = p.genes.length, l = [], e = Math.round(100 * Math.log(p.T)), food = new Float64Array(N + 1), coin = new Float64Array(N + 1); let a0 = Infinity, b0 = Infinity
        for (let k = N; k >= 0; k--) { const it = p.snap[k][1].items; let s = 0; for (const [i] of T.food) s += it[i] * this.foodHeal[i]; food[k] = a0 = Math.min(a0, s); coin[k] = b0 = Math.min(b0, it[C] || 0) }
        for (let k = 0; k < N; k++) {
          const x = p.genes[k], s = x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'xp' ? this.styleof(x) : -1, t = s < 0 ? 0 : p.snap[k + 1][0] - p.snap[k][0]; if (!(t > Math.max(300, 0.001 * p.T))) continue
          const st = p.snap[k][1], lv = this.levels(st), eq = this.worn(st), ek = eq.k ?? eq.join(), f = (a, c) => { const r = this.fight(st, a, lv, eq, ek, null, c); return !r || typeof r === 'string' ? null : r }, sk = x.u[1], a = this.act(x.a), r0 = f(a, x.c || 0), q0 = (p.snap[k + 1][1].xp[sk] - st.xp[sk]) / t; if (!r0 || !(q0 > 0)) continue
          const eats = Math.max(0, food[k + 1]), c0 = r0.n ? this.item(r0, C) : 0, z = []; let cf = -1
          for (const y of this.foes(x.a.slice(x.a.lastIndexOf(':') + 1))) {
            if (y === x.a) continue; const b = this.act(y); if (b.event || !(b.reqs || []).every(q => this.has(st, q))) continue; let best = null
            for (const c of x.c ? [x.c, 0] : [0]) { const r = f(b, c), q = r ? this.xpr(b, r, sk) : 0; if (!(q > 1.02 * q0)) continue; const u = t * q0 / q, m = Math.max(0, r.need * u - eats - r0.need * t); if (cf < 0 && m > 0) { const was = this.priced(); this.quote(st); cf = this.cf; this.priced(was) } const w = Math.max(0, c0 * t - this.item(r, C) * u - coin[k + 1]), g = t - u - (m > 0 ? m * cf : 0) - 0.08 * w - 0.05 * Math.max(0, (r.pp || 0) * u - (r0.pp || 0) * t); if (g > 60 && (!best || g > best.g)) best = { k, y, c, g } }
            if (best) z.push(best)
          }
          z.sort((u, v) => v.g - u.g); for (const b of z.slice(0, 4)) l.push(b)
        }
        l.sort((x, y) => y.g - x.g)
        for (const z of l) {
          if (Date.now() > end) break; const x = p.genes[z.k], n = e + x.a + Math.round(p.snap[z.k][1].xp[x.u[1]] / 1000) + z.y + z.c; if (old.has(n)) continue; old.add(n); const q = this.clone(p); q.genes = p.genes.slice(); q.genes.splice(z.k, 1, ...this.dine(p, p.snap[z.k][0], p.snap[z.k][1], { ...x, a: z.y, c: z.c, f: undefined, fed: undefined }))      // (it eats what would be left over)
          this.due = Math.min(due || Infinity, end + 500, Date.now() + 1500); if (stat) stat.tried++; const ok = this.repair(q, p.T + 0.5 * z.g, z.k, 80); this.due = due; const r = ok && q.T > p.T - 0.5 * z.g ? this.excess(q, 0.3) : q; if (stat && stat.log) stat.log(z, p, ok ? r : null, q)
          if (ok && this.score(r) < this.score(p) - 1e-6) { if (stat) stat.ok++; p = r; more = true; break }
        }
      }
    } finally { this.slims = slims; this.due = due }
    return p
  }

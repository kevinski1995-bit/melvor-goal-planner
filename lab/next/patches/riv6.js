  /* Long fights for experience against another monster. The search looks for a monster with the prices of the start, where food is dear, and so it stays with one that hardly hits although food for thousands of hours lies in the bank later on.
     Here every long fight is held against the others of its style at that moment: food that nobody eats until the end costs nothing, slayer coins that stay until the end neither. The most promising first, each made to fit.
     Which monsters are worth a look is found out roughly and kept for all states with about the same levels and the same equipment (this.near_): blow by blow for all of them would take seconds for every new plan */
  rival(p, secs = 4, stat = null) {
    const T = this.T, end = Date.now() + 1000 * secs, { slims, due } = this, old = this.rival_ ||= new Set(), near = this.near_ ||= new Map(), C = T.coins; this.slims = false; this.vied = true
    try {
      p = this.bouts(p, 0.002)
      for (let more = true; more && Date.now() < end;) {
        more = false; const N = p.genes.length, l = [], ks = [], e = Math.round(100 * Math.log(p.T)), food = new Float64Array(N + 1), coin = new Float64Array(N + 1), stop = Date.now() + 0.6 * (end - Date.now()); let a0 = Infinity, b0 = Infinity
        for (let k = N; k >= 0; k--) { const it = p.snap[k][1].items; let s = 0; for (const [i] of T.food) s += it[i] * this.foodHeal[i]; food[k] = a0 = Math.min(a0, s); coin[k] = b0 = Math.min(b0, it[C] || 0) }
        for (let k = 0; k < N; k++) { const x = p.genes[k], t = x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'xp' && this.styleof(x) >= 0 ? p.snap[k + 1][0] - p.snap[k][0] : 0; if (t > Math.max(300, 0.001 * p.T)) ks.push([t, k]) } ks.sort((a, b) => b[0] - a[0])
        for (const [t, k] of ks) {
          if (Date.now() > stop) { this.vied = false; break }
          const x = p.genes[k], c = x.c || 0, st = p.snap[k][1], lv = this.levels(st), eq = this.worn(st), ek = eq.k ?? eq.join(), f = (a, c, free = null) => { const r = this.fight(st, a, lv, eq, ek, free, c); return !r || typeof r === 'string' ? null : r }, sk = x.u[1], a = this.act(x.a), r0 = f(a, c), q0 = (p.snap[k + 1][1].xp[sk] - st.xp[sk]) / t; if (!r0 || !(q0 > 0)) continue
          const style = x.a.slice(x.a.lastIndexOf(':') + 1), nk = `${style}|${sk}|${this.cs.map((q, n) => q === this.SLAY ? Math.floor(lv[n] / 10) : q === this.HP || q === this.PRAY || q === 18 ? 0 : Math.round(lv[n] / 6)).join()}`; let top = near.get(nk)
          if (!top) { top = []; for (const y of this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = f(b, 0, HERE), m = r ? this.xpr(b, r, sk) : 0; if (m > 0) top.push([m, y]) } top.sort((a, b) => b[0] - a[0]); if (near.size > 400) near.clear(); near.set(nk, top) }
          const eats = Math.max(0, food[k + 1]), c0 = r0.n ? this.item(r0, C) : 0, z = [], m0 = (top.find(z => z[1] === x.a) || [0])[0]; let seen = 0
          for (const [m1, y] of top) {
            if (m1 < 0.8 * m0) break; if (y === x.a) continue; const b = this.act(y); if (!(b.reqs || []).every(q => this.has(st, q))) continue; if (++seen > 12) break; let best = null
            for (const n of c ? [c, 0] : [0]) { const r = f(b, n), q = r ? this.xpr(b, r, sk) : 0; if (!(q > 1.02 * q0)) continue; const u = t * q0 / q, m = Math.max(0, r.need * u - eats - r0.need * t); const w = Math.max(0, c0 * t - this.item(r, C) * u - coin[k + 1]), g = t - u - 0.08 * w - 0.05 * Math.max(0, (r.pp || 0) * u - (r0.pp || 0) * t); if (g > 60 && (!best || g > best.g)) best = { k, y, c: n, g, m } }
            if (best) z.push(best)
          }
          z.sort((u, v) => v.g - u.g); for (const b of z.slice(0, 4)) l.push(b)
        }
        l.sort((x, y) => y.g - x.g); for (let n = 0, was = null; n < l.length && n < 12; n++) { const z = l[n]; if (!(z.m > 0)) continue; was ||= this.priced(); this.quote(p.snap[z.k][1], 20, 0.35); z.g -= z.m * this.cf; z.m = 0; if (n === l.length - 1 || n === 11 || Date.now() > stop) { this.priced(was); was = null; break } if (was && !l.slice(n + 1, 12).some(z => z.m > 0)) { this.priced(was); was = null } }      // food that is missing costs what it costs at that time
        for (let n = l.length - 1; n >= 0; n--) if (!(l[n].g > 60) || l[n].m > 0) l.splice(n, 1); l.sort((x, y) => y.g - x.g)
        for (const z of l) {
          if (Date.now() > end) { this.vied = false; break } const x = p.genes[z.k], n = e + x.a + Math.round(p.snap[z.k][1].xp[x.u[1]] / 1000) + z.y + z.c; if (old.has(n)) continue; old.add(n); const q = this.clone(p); q.genes = p.genes.slice(); q.genes.splice(z.k, 1, ...this.dine(p, p.snap[z.k][0], p.snap[z.k][1], { ...x, a: z.y, c: z.c, f: undefined, fed: undefined }))      // (it eats what would be left over)
          this.due = Math.min(due || Infinity, end + 500, Date.now() + 1500); if (stat) stat.tried++; const ok = this.repair(q, p.T + 0.5 * z.g, z.k, 80); this.due = due; const r = ok && q.T > p.T - 0.5 * z.g ? this.excess(q, 0.3) : q; if (stat && stat.log) stat.log(z, p, ok ? r : null, q)
          if (ok && this.score(r) < this.score(p) - 1e-6) { if (stat) stat.ok++; p = r; more = true; break }
        }
      }
    } finally { this.slims = slims; this.due = due }
    return p
  }

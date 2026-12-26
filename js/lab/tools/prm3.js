  /* What block k of plan p saves when the XP d (skill -> XP; negative: missing) has been gained before it: seconds, only for fights (levels make every hit count more). Levels are taken from the middle of the block */
  eager(p, k, d) {
    const x = p.genes[k], s = x.k === 'do' && x.a !== 'AGI' ? this.styleof(x) : -1; if (s < 0) return 0; const t = p.snap[k + 1][0] - p.snap[k][0]; if (!(t > 0.002 * p.T)) return 0
    const a = this.act(x.a), st = p.snap[k][1], u = st.xp, v = p.snap[k + 1][1].xp, l0 = this.levels(st).slice(), l1 = l0.slice(); this.cs.forEach((i, j) => { const m = (u[i] + v[i]) / 2; l0[j] = this.level(m); l1[j] = this.level(Math.max(0, m + d[i])) }); if (l1.every((z, j) => z === l0[j])) return 0
    const f = l => { const r = this.fight(st, a, l, undefined, undefined, null, x.c || 0); return !r || typeof r === 'string' ? 0 : this.xpr(a, r, s) }, r0 = f(l0), r1 = f(l1); return r0 > 0 ? r1 > 0 ? t * (1 - r0 / r1) : -t : 0
  }
  /* the skill a fight trains by its style, -1: no fight */
  styleof(x) { const n = x.a.slice(x.a.lastIndexOf(':') + 1), M = this.stances(); if (!/^(combat|dungeon|tasks):/.test(x.a)) return -1; for (const i of Object.keys(M)) if (M[i] === n) return +i; return 19 }
  /* Whole phases change places. What is trained first makes the rest quicker (Strength before Attack and Defence), what is made on the way pays for what comes later, and one change of a short block never gets there. A long step, alone or with the short ones
     that stand right before it for its sake, goes in front of an earlier long one, or that one behind it; the repair fills the gaps. What the levels promise first, then big ones; what was tried is remembered (this.permuted) as long as the plan is about as long */
  permute(p, secs = 4, stat = null) {
    const end = Date.now() + 1000 * secs, { slims, due } = this, old = this.permuted ||= new Set(), name = x => x.a + ' ' + x.u.map(v => typeof v === 'number' ? Math.round(v) : v).join(' '); this.slims = false; const own = p; p = this.bouts(p)
    try {
      for (let more = true; more && Date.now() < end;) {
        more = false; const l = [], c = [], e = Math.round(40 * Math.log(p.T)), t0 = Date.now(); p.genes.forEach((x, i) => { const d = p.snap[i + 1][0] - p.snap[i][0]; if (x.k === 'do' && x.a !== 'AGI' && d > 0.015 * p.T) l.push({ i, d, x, n: name(x) }) })
        const xp = k => p.snap[k][1].xp, by = (a, b, f = 1) => { const u = xp(a), v = xp(b); return u.map((y, i) => f * (v[i] - y)) }, sum = (a, b, d) => { let g = 0; for (let k = a; k < b; k++) g += this.eager(p, k, d); return g }
        for (let b = 1; b < l.length; b++) for (let a = 0; a < b; a++) if (l[a].x.a !== l[b].x.a) {
          const h = l[b - 1].i + 1, t = l[a].i, z = l[b].i, w = Math.min(l[a].d, l[b].d), n = e + l[a].n + '|' + l[b].n; c.push({ f: z, z, t, w, n: n + 'a', g: sum(t, z, by(z, z + 1)) + sum(z, z + 1, by(t, z, -1)) })
          if (h < z && b > a + 1) c.push({ f: h, z, t, w, n: n + 'b', g: sum(t, h, by(h, z + 1)) + sum(h, z + 1, by(t, h, -1)) }); if (t + 1 < z) c.push({ f: t + 1, z, t, w, n: n + 'c', g: sum(t, t + 1, by(t + 1, z + 1)) + sum(t + 1, z + 1, by(t, t + 1, -1)) })
        }
        for (const m of c) m.w = (m.g > 60 ? 10 * m.g : 0) + m.w * (0.3 + this.rng.next()) * 0.02; c.sort((x, y) => y.w - x.w); if (stat) stat.see = (stat.see || 0) + (Date.now() - t0) / 1000
        for (const m of c) {
          if (Date.now() > end) break; if (old.has(m.n)) continue; old.add(m.n); const q = this.clone(p), g = q.genes.splice(m.f, m.z - m.f + 1); q.genes.splice(m.t, 0, ...g); this.due = Math.min(due || Infinity, end + 500, Date.now() + 1200); if (stat) stat.tried++
          const ok = this.repair(q, 1.02 * p.T + Math.max(0, m.g), m.t, 60); this.due = due; let r = q; if (ok) { if (stat) stat.ok++; if (q.T > p.T) r = this.excess(q, 0.2) }
          if (stat && stat.log) stat.log(m, p, ok ? r : null); if (ok && this.score(r) < this.score(p) - 1e-6) { p = r; more = true; break }
        }
      }
    } finally { this.slims = slims; this.due = due }
    return this.score(p) < this.score(own) ? p : own
  }

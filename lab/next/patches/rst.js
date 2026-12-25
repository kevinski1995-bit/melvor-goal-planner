  /* Attack, Strength and Defence are trained by the same fights, only the attack style differs, and the order matters: Strength first makes every later fight faster. No other move changes the style, because the levels asked for later have to
     change with it. Here a long fight takes the style of a skill that is trained later, and the first later fight of that skill makes up for what is missing of the first one. The longest fights first */
  restyle(p, secs = 8, stat = this.restyle_ = { from: p.T, tried: 0, ok: 0 }, vain = this.styled_ ||= new WeakMap()) {
    const end = Date.now() + secs * 1000, M = { 16: 'Stab', 17: 'Slash', 18: 'Block' }, of = x => { if (x.k !== 'do' || x.a === 'AGI') return -1; const i = x.a.lastIndexOf(':'), s = x.a.slice(i + 1); return s === M[16] ? 16 : s === M[17] ? 17 : s === M[18] ? 18 : -1 }, to = (x, b) => x.a.slice(0, x.a.lastIndexOf(':') + 1) + M[b]
    for (let n = 0; n < 200 && Date.now() < end; n++) {
      const g = p.genes, N = g.length, last = p.snap[N][1].xp, dur = k => p.snap[k + 1][0] - p.snap[k][0], l = [], S = g.map(of)
      for (let k = 0; k < N; k++) { const a = S[k], d = a < 0 ? 0 : dur(k); if (!(d > Math.max(300, 0.001 * p.T))) continue; for (const b of [16, 17, 18]) { if (b === a || !(last[b] > p.snap[k + 1][1].xp[b] + 1) || vain.get(g[k])?.has(b)) continue; const y = to(g[k], b); if (!this.act(y)) continue
        let h = 0, j = -1; for (let i = k + 1; i < N; i++) if (S[i] === b && dur(i) > 60) { h += dur(i); if (j < 0 && dur(i) > 0.05 * d) j = i } if (h > 120) l.push({ k, a, b, j, y, h: Math.min(d, h) }) } }
      if (!l.length) break; l.sort((x, y) => y.h - x.h); const z = l[0], { k, a, b, j, y } = z, x = g[k], s0 = p.snap[k][1], s1 = p.snap[k + 1][1]; if (!vain.has(x)) vain.set(x, new Set()); vain.get(x).add(b)
      const act = this.act(y), r = this.fight(s0, act, undefined, undefined, undefined, null, x.c || 0); if (!r || typeof r === 'string') continue
      const got = this.xpr(act, r, b) * dur(k), u = x.u[0] === 'xp' && x.u[1] === a ? ['xp', b, Math.min(last[b], s0.xp[b] + got)] : x.u, q = this.clone(p), { slims } = this
      q.genes = g.flatMap((v, i) => i === k ? [{ ...x, a: y, u }] : i === j ? [v, { ...this.do(this.act(to(v, a)) || this.act(x.a), ['xp', a, p.snap[j + 1][1].xp[a]]), c: v.c, h: v.h, e: v.e, w: v.w }] : [v]); stat.tried++; let ok
      this.slims = false; try { ok = this.repair(q, stat.far || p.T, k, 80) } finally { this.slims = slims } stat.log && stat.log(ok ? q.T : 0, z, q, p); if (ok && q.T < p.T - 1) { p = q; stat.ok++ }
    } stat.to = p.T; return p
  }

  restyle(p, secs = 8, stat = this.restyle_ = { from: p.T, tried: 0, ok: 0 }, vain = this.styled_ ||= new WeakMap()) {
    const end = Date.now() + secs * 1000, M = this.stances(), K = Object.keys(M).map(Number), of = x => { if (x.k !== 'do' || x.a === 'AGI') return -1; const s = x.a.slice(x.a.lastIndexOf(':') + 1), b = K.find(b => M[b] === s); return b === undefined ? -1 : b }, to = (x, b) => x.a.slice(0, x.a.lastIndexOf(':') + 1) + M[b]
    const own = p; p = this.bouts(p)      // a fight for a fixed time would not get shorter when another one takes over its XP
    for (let n = 0; n < 200 && Date.now() < end; n++) {
      const g = p.genes, N = g.length, last = p.snap[N][1].xp, dur = k => p.snap[k + 1][0] - p.snap[k][0], l = [], S = g.map(of)
      for (let k = 0; k < N; k++) { const a = S[k], d = a < 0 ? 0 : dur(k); if (!(d > Math.max(300, 0.001 * p.T))) continue; for (const b of K) { if (b === a || !(last[b] > p.snap[k + 1][1].xp[b] + 1) || vain.get(g[k])?.has(b)) continue; const y = to(g[k], b); if (!this.act(y)) continue
        let h = 0, j = -1; for (let i = k + 1; i < N; i++) if (S[i] === b && dur(i) > 60) { h += dur(i); if (j < 0 && dur(i) > 0.05 * d) j = i } if (h > 120) l.push({ k, a, b, j, y, h: Math.min(d, h) }) } }
      if (!l.length) break; l.sort((x, y) => y.h - x.h); const z = l[0], { k, a, b, j, y } = z, x = g[k], s0 = p.snap[k][1], s1 = p.snap[k + 1][1]; if (!vain.has(x)) vain.set(x, new Set()); vain.get(x).add(b)
      const act = this.act(y), r = this.fight(s0, act, undefined, undefined, undefined, null, x.c || 0); if (!r || typeof r === 'string') continue
      const got = this.xpr(act, r, b) * dur(k), u = x.u[0] === 'xp' && x.u[1] === a ? ['xp', b, Math.min(last[b], s0.xp[b] + got)] : x.u, { slims } = this
      /* what makes up for the missing XP: nothing of its own (the last fight of that skill gets longer, what a level is needed for before asks for it), the same fight later, or the later one in the other style */
      const more = j < 0 ? [null] : [null, x.a, ...to(g[j], a) !== x.a && this.act(to(g[j], a)) ? [to(g[j], a)] : []]; let best = null; this.slims = false
      try { for (const m of more) { const q = this.clone(p); q.genes = g.flatMap((v, i) => i === k ? [{ ...x, a: y, u }] : i === j && m ? [v, m === x.a ? { ...x, u: ['xp', a, p.snap[j + 1][1].xp[a]] } : { ...this.do(this.act(m), ['xp', a, p.snap[j + 1][1].xp[a]]), c: v.c, h: v.h, e: v.e, w: v.w }] : [v]); stat.tried++
        const ok = this.repair(q, best ? best.T : stat.far || p.T, k, 80); stat.log && stat.log(ok ? q.T : 0, z, q, p, m); if (ok && q.T < (best ? best.T : p.T) - 1) best = q } } finally { this.slims = slims }
      if (best) { p = best; stat.ok++ }
    } if (!(this.score(p) < this.score(own))) p = own; stat.to = p.T; return p
  }

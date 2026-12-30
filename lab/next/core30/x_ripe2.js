'use strict'
/* training that waits for better goods, a whole skill from a level on (prototype of ripen): LIST=1 only the estimates, TRY=n real tries, ONE=1 goes on from each success */
module.exports = ({ P, p: p0, T, out, nm, H, d }) => {
  const sh = i => T.items[i].replace(/^.*:/, ''), SK = T.skills.map(s => s.replace(/^.*:/, '')), t00 = Date.now(); let p = p0
  const work = p => {
    const S = p.snap, N = p.genes.length, E = S[N][1], G = P.goal.xp.map(z => z[0]).filter(s => s !== P.SUM), dur = k => S[k + 1][0] - S[k][0]; P.costs(p, 0); const lows = new Map(), low = i => { let A = lows.get(i); if (!A) { A = new Float64Array(N + 1); let q = 0; for (const [j, n] of P.goal.items) if (j === i) q = n; for (let n = N, m = Infinity; n >= 0; n--) A[n] = m = Math.min(m, S[n][1].items[i] - q); lows.set(i, A) } return A }
    const acts = p.genes.map((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || !T.tiers[x.a] || x.f >= 0) return null; const a = P.tier(S[k][1], x.a); return a && a.kind !== 'combat' && a.kind !== 'course' ? a : null }), spots = k0 => { const l = [], long = []; for (let k = k0; k < N; k++) if (p.genes[k].k === 'do' && dur(k) > 0.001 * p.T) long.push(k); for (const k of long.sort((a, b) => dur(b) - dur(a))) { if (l.length > 9) break; if (!l.some(m => Math.abs(S[m][0] - S[k][0]) < 0.02 * p.T)) l.push(k) } l.push(N); return l.sort((a, b) => a - b) }
    /* the plan without what trains skill s above x1 before block m: { h: genes, cost: seconds, top: the experience it reached, from } */
    const without = (s, x1, m) => {
      const h = p.genes.slice(), own = new Map(), left = new Map(); let cost = 0, top = 0, from = N; const less = (k, f) => { if (!(f > 0)) return; const A = S[k][1], B = S[k + 1][1]; from = Math.min(from, k); for (const [i] of acts[k].inp || []) { const q = (A.items[i] - B.items[i]) * f; if (q > 0.5) own.set(i, (own.get(i) || 0) + q) } let w = 1; for (const y of G) if (y !== s && B.xp[y] > A.xp[y]) w -= (B.xp[y] - A.xp[y]) * P.xprice(p, k, y) / Math.max(1, dur(k)); cost += f * dur(k) * Math.max(0, w) }
      for (let k = 0; k < m; k++) { const a = acts[k]; if (!a || a.skill !== s || !(a.inp && a.inp.length)) continue; const x = h[k], [w, q] = P.aim(x.u), A = S[k][1].xp[s], B = S[k + 1][1].xp[s]; if (w !== 'xp' || q !== s || !(B > x1 + 1)) continue; const f = Math.min(1, (B - x1) / (B - A)); top = Math.max(top, B); less(k, f); h[k] = f > 0.99 ? null : { ...x, u: ['xp', s, x1] } }
      if (!top) return null; for (let r = 0; r < 60 && own.size; r++) {      // what was made for it: the last ones first
        const [i, q0] = own.entries().next().value; own.delete(i); let w = 0.98 * q0; for (let j = m - 1; j >= 0 && w > 1e-6; j--) { const z = h[j]; if (!z || z.k !== 'do' || z.u[0] !== 'have' || z.u[1] !== i || !acts[j]) continue; const got = S[j + 1][1].items[i] - S[j][1].items[i], had = left.get(j) ?? got, e = Math.min(w, had); if (!(e > 0)) continue; w -= e; left.set(j, had - e); less(j, e / got); top = Math.max(top, acts[j].skill === s ? S[j + 1][1].xp[s] : 0); for (let n = j; n < m; n++) { const y = h[n]; if (y && y.k === 'do' && y.u[0] === 'have' && y.u[1] === i) h[n] = { ...y, u: ['have', i, Math.max(1e-3, y.u[2] - e), ...y.u.slice(3)] } } if (had - e < 0.02 * got) h[j] = null }
      } return { h, cost, top, from }
    }
    const cand = []; for (const s of G) {
      const seen = new Set(), all = []; for (const z of P.src_.xp.get(s) || []) {
        const b = z[0], c = z[3] || 0; if (b.kind === 'combat' || b.kind === 'course' || !(b.inp && b.inp.length) || seen.has(b.key + c)) continue; seen.add(b.key + c); const x1 = b.level > 1 ? P.X(b.level) + 1e-3 : 0; if (!(E.xp[s] > x1 * 1.05)) continue; let k0 = S.findIndex(z => z[1].xp[s] > x1); if (k0 < 0) continue
        for (const m of spots(k0)) {
          const o = without(s, x1, m); if (process.env.DBG === b.key.replace(/^.*:/, '')) out('dbg0', m, (S[m][0] / H).toFixed(1), o ? 'cost ' + (o.cost / 60).toFixed(0) + ' top ' + o.top.toFixed(0) : 'none'); if (!o || !(o.cost > Math.max(600, 1e-3 * p.T))) continue; const st = S[m][1]; if (!z[2].every(q => P.has(st, q))) continue; const tb = P.tier(st, b.key) || b, r = P.rec(st, tb, c, P.gearFor(st, tb, c, ['xp', s, o.top])), v = r ? P.xpr(tb, r, s) : 0; if (!(v > 0)) continue; const t = (o.top - x1) / v; let paid = 0; for (const n of r.neg) { if (n === r.fd) continue; const i = r.it[n], q = -r.iq[n] * t; paid += P.bulk(st, i, Math.max(0, q - Math.max(0, low(i)[m])), 2) }
          if (process.env.DBG === b.key.replace(/^.*:/, '')) out('dbg', m, (S[m][0] / H).toFixed(1), 'cost', (o.cost / 60).toFixed(0), 't', (t / 60).toFixed(0), 'paid', (paid / 60).toFixed(0), 'x1', x1.toFixed(0), 'top', o.top.toFixed(0), r.neg.map(n => sh(r.it[n]) + ' ' + (-r.iq[n] * t).toFixed(0) + ' ' + (P.bulk(st, r.it[n], -r.iq[n] * t, 2) / 60).toFixed(0) + ' min').join(', '))
          const hope = o.cost - t - 0.5 * paid; if (hope > Math.max(300, 5e-4 * p.T)) all.push({ hope, s, b: tb, c, m, x1, t, paid, o })
        }
      } all.sort((a, b) => b.hope - a.hope); const by = new Map(); for (const z of all) { const l = by.get(z.b.key) || []; if (l.length > 3 || by.size > 4 && !l.length || l.some(m => Math.abs(S[m][0] - S[z.m][0]) < 0.03 * p.T)) continue; l.push(z.m); by.set(z.b.key, l); cand.push(z) }
    } return cand.sort((a, b) => b.hope - a.hope)
  }
  let cand = work(p); out('estimates in', ((Date.now() - t00) / 1000).toFixed(1), 's,', cand.length, 'candidates'); const only = process.env.SKILL
  const show = z => [(z.hope / 60).toFixed(0).padStart(6), 'min', SK[z.s], 'costs', (z.o.cost / 60).toFixed(0), '->', z.b.key.replace(/^.*:/, '') + '+' + z.c, 'at', z.m, (p.snap[z.m][0] / H).toFixed(1) + ' h', 'takes', (z.t / 60).toFixed(0), '+', (z.paid / 60).toFixed(0)]
  for (const z of cand.slice(0, +(process.env.TOP || 30))) out(...show(z)); if (process.env.LIST) return
  let n = 0; for (const z of cand.filter(z => !only || SK[z.s] === only).slice(0, +(process.env.TRY || 10))) {
    const { hope, s, b, c, m, x1, o } = z, t0 = Date.now(), y = { k: 'do', a: b.key, c, p: 1, u: ['xp', s, o.top] }, q = P.clone(p), h = o.h.slice(); h.splice(m, 0, y); q.genes = h.filter(z => z); const slims = P.slims, leash = P.leash; let ok = false; P.slims = false; P.leash = 0; try { ok = P.repair(q, p.T + hope, Math.min(o.from, m), 300) } finally { P.slims = slims; P.leash = leash } const t1 = Date.now(), T1 = q.T; let e = q; if (ok && q.T > p.T - hope) e = P.excess(q, 5)
    out('try', ++n, ...show(z), '|', ok ? 'repaired ' + ((T1 - p.T) / 60).toFixed(1) + ' min, trimmed ' + ((e.T - p.T) / 60).toFixed(1) : 'fails ' + JSON.stringify(q.why || P.why).slice(0, 100), ((t1 - t0) / 1000).toFixed(1) + ' s +' + ((Date.now() - t1) / 1000).toFixed(1))
  }
}

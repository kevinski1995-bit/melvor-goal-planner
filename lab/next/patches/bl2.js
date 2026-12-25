  /* Rocks in turns, two trees at once and thieves bring several things in one step, and experience besides. Which of them is the best for a step depends on what the other steps of the skill bring, so all of them are chosen together, by a
     small linear program (covers): the steps of the skill are slots, each with the actions that are open there and their rates; what later steps take has to be there in time, and the levels, too. The least time of all slots together.
     { hope: seconds, k: first block that changes, genes } or null */
  mingles(p, s) {
    const g = p.genes, N = g.length, H = 3600, dur = k => p.snap[k + 1][0] - p.snap[k][0], E = [], gx = this.goal.xp.find(z => z[0] === s); let all = 0
    for (let k = 0; k < N; k++) { const x = g[k]; if (x.k !== 'do' || x.a === 'AGI' || x.pin || this.earns(x.u)) continue; const a = this.act(x.a), D = a.skill === s && WILD.has(a.kind) ? dur(k) : 0, u = this.aim(x.u); if (!(D > 60) || !(u[0] === 'have' || u[0] === 'xp' && u[1] === s)) continue; E.push({ k, x, a, D, st: p.snap[k][1], s1: p.snap[k + 1][1], train: u[0] === 'xp' }); all += D }
    if (!(all > Math.max(600, 0.003 * p.T))) return null; const n = E.length, items = new Map(), end = e => e + 1 < n ? E[e + 1].k : N
    for (const z of E) { const r = z.r = this.rec(z.st, z.a, z.x.c || 0, this.gearFor(z.st, z.a, z.x.c || 0, z.x.u)); z.xp = z.s1.xp[s] - z.st.xp[s]; z.f = r && r.xp > 0 ? Math.max(0.8, Math.min(1.5, z.xp / z.D / r.xp)) : 1; if (r) for (let q = 0; q < r.n; q++) if (r.iq[q] > 0) items.set(r.it[q], 0) }
    const due = [], price = i => Math.min(this.ci[i], 1e5); for (const i of items.keys()) { const goal = this.goal.items.reduce((q, z) => q + (z[0] === i ? z[1] : 0), 0), R = []; let sum = 0, top = 0; for (let e = 0; e < n; e++) { sum += E[e].s1.items[i] - E[e].st.items[i]; let low = Infinity; for (let j = E[e].k + 1; j <= end(e); j++) low = Math.min(low, p.snap[j][1].items[i] - (j === N ? goal : 0)); const r = sum - Math.max(0, low); R.push(r > top * 1.0001 + 1e-6 ? r : 0); top = Math.max(top, r) } if (top * price(i) > 0.01 * all) due.push({ i, R, w: top * price(i) }) } due.sort((a, b) => b.w - a.w); due.length = Math.min(due.length, 7)
    const cols = [], tag = []; due.forEach((z, d) => z.R.forEach((r, e) => { if (r > 0) { cols.push(['i', d, e, r]) } })); let sum = 0, top = 0; const C = E.map(z => this.peers(s).filter(b => b.reqs.every(q => this.has(z.st, q))))
    for (let e = 0; e < n; e++) { let q = 0; for (const b of C[e]) for (const y of b.reqs) if (y[0] === 0 && y[1] === s) q = Math.max(q, y[2]); let r = q - E[e].st.xp[s] + sum; if (e && r > top + 1) { cols.push(['x', 0, e - 1, r]); top = r } sum += E[e].xp; r = E[e].train ? sum : e === n - 1 && gx ? sum - (p.snap[N][1].xp[s] - gx[1]) : 0; if (r > top + 1) { cols.push(['x', 0, e, r]); top = r } }
    if (cols.length < 2) return null; const rows = [], who = []; for (let e = 0; e < n; e++) for (const b of C[e]) {
      const z = E[e], own = b === z.a, c = own ? z.x.c || 0 : Math.max(0, (b.combos || []).findIndex(y => y.name === ((z.a.combos || [])[z.x.c || 0] || {}).name)); let xp, it; if (own) { xp = z.xp / z.D; it = due.map(y => (z.s1.items[y.i] - z.st.items[y.i]) / z.D) } else { const o = b.out || []; if (o.length && !o.some(y => due.some(w => w.i === y[0])) && b.turns) continue; const r = this.rec(z.st, b, c, this.gearFor(z.st, b, c, z.x.u)); if (!r) continue; xp = r.xp * z.f; it = due.map(y => this.item(r, y.i) * z.f) }
      rows.push(cols.map(([t, d, q, r]) => q < e ? 0 : Math.max(0, t === 'x' ? xp : it[d]) * H / r)); who.push({ e, b, c, xp, it }) }
    const t = this.covers(rows); if (!t) return null; let need = 0; const mix = E.map(() => []); t.forEach((y, q) => { need += y * H; if (y * H > 30) mix[who[q].e].push({ ...who[q], t: y * H }) }); const hope = all - need, more = due.map(() => 0); let mx = 0, first = -1; const out = new Map()
    for (let e = 0; e < n; e++) { const z = E[e], l = mix[e]; let xp = z.st.xp[s] + mx; const have = due.map((y, d) => z.st.items[y.i] + more[d]), h = []; l.sort((a, b) => b.xp - a.xp)
      l.forEach((y, q) => { let f = 0, u = null; due.forEach((w, d) => { have[d] += y.it[d] * y.t; const v = y.it[d] * y.t / Math.max(...w.R); if (v > f && !l.slice(q + 1).some(o => o.it[d] * o.t > 3 * y.it[d] * y.t)) { f = v; u = ['have', w.i, have[d]] } }); xp += y.xp * y.t; const own = z.train && q === l.length - 1; h.push({ ...z.x, a: y.b.key, c: y.c, u: own && Math.abs(xp - z.s1.xp[s]) < 0.002 * xp ? z.x.u : u && f > 0.02 && !own ? u : ['xp', s, xp] }) })
      if (l.length !== 1 || l[0].b !== z.a || Math.abs(l[0].t - z.D) > 0.02 * z.D + 60) { if (first < 0) first = z.k; out.set(z.k, h) } due.forEach((w, d) => { more[d] += l.reduce((q, y) => q + y.it[d] * y.t, 0) - (z.s1.items[w.i] - z.st.items[w.i]) }); mx += l.reduce((q, y) => q + y.xp * y.t, 0) - z.xp }
    return first < 0 ? null : { s, hope, k: first, all, need, n: rows.length, m: cols.length, l: [...out], genes: g.flatMap((x, k) => out.get(k) || [x]) }
  }
  /* the actions of a skill that need no material */
  peers(s) { const m = this.peers_ ||= new Map(); let l = m.get(s); if (!l) m.set(s, l = this.T.acts.filter(a => a.skill === s && WILD.has(a.kind) && !(a.inp && a.inp.length))); return l }
  /* the least sum of t with t·A >= 1 in every column (A >= 0, a row for each t): simplex on the dual, which starts at 0. null: a column cannot be reached */
  covers(A) {
    const n = A.length, m = n ? A[0].length : 0, M = A.map(r => Float64Array.from([...r, 1])), z = new Float64Array(m + 1).fill(1), row = A.map((_, i) => m + i), col = Array.from({ length: m }, (_, j) => j); z[m] = 0
    for (let k = 0; k < 600; k++) {
      let j = -1, v = 1e-9; for (let q = 0; q < m; q++) if (z[q] > v) { v = z[q]; j = q } if (j < 0) { const t = new Float64Array(n); for (let q = 0; q < m; q++) if (col[q] >= m) t[col[q] - m] = Math.max(0, -z[q]); return t }
      let i = -1, r = Infinity; for (let q = 0; q < n; q++) if (M[q][j] > 1e-11) { const y = M[q][m] / M[q][j]; if (y < r - 1e-14) { r = y; i = q } } if (i < 0) return null
      const P = M[i], d = P[j]; for (let q = 0; q <= m; q++) P[q] = q === j ? 1 / d : P[q] / d; const sub = R => { const f = R[j]; if (!f) return; for (let q = 0; q <= m; q++) R[q] = q === j ? -f / d : R[q] - f * P[q] }
      for (let q = 0; q < n; q++) if (q !== i) sub(M[q]); sub(z); [row[i], col[j]] = [col[j], row[i]]
    } return null
  }
  mingle(p, secs = 3, stat = this.mingle_ = { from: p.T, tried: 0, ok: 0 }, vain = this.mingled_ ||= new WeakMap()) {
    const end = Date.now() + secs * 1000, skills = this.T.skills.map((_, s) => s).filter(s => this.peers(s).length && !this.masteries(s)); let done = new Set()
    for (let n = 0; n < 30 && Date.now() < end; n++) {
      let z = null; for (const s of skills) { if (done.has(s)) continue; const y = this.mingles(p, s); if (!y || !(y.hope > Math.max(120, 0.0005 * p.T))) { done.add(s); continue } if (!z || y.hope > z.hope) z = y } if (!z) break
      const q = this.clone(p), { slims } = this; q.genes = z.genes; stat.tried++; let ok; this.slims = false; try { ok = this.repair(q, stat.far || p.T + 0.5 * z.hope, z.k, 80) } finally { this.slims = slims }
      stat.log && stat.log(ok ? q.T : 0, z, q, p); if (ok && q.T < p.T - 1) { p = q; stat.ok++ } else done.add(z.s)
    } stat.to = p.T; return p
  }

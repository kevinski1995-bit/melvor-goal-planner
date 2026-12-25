  /* Which part first? One that makes what the others use up: whoever trains Woodcutting to 99 has the logs for Firemaking and Fletching afterwards, the other way round they are cut twice. runs: every part played alone from the start.
     Counted are the seconds that a part spends on the skills of another one */
  foremost(runs) {
    const N = runs.length, G = this.goal, s0 = this.start_, T = this.T, own = runs.map(r => { const o = new Set(); if (!r) return o; const e = r.B.snap[r.B.genes.length][1]; for (const [s, q] of G.xp) if (s0.xp[s] < q - 1 && e.xp[s] >= q - 1) o.add(s); for (const [m, q] of this.mg) if (s0.mxp[m] < q - 1 && e.mxp[m] >= q - 1) o.add(T.mskill[m]); return o })
    const spent = runs.map(r => { const h = new Map(); if (r) r.B.genes.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI') { const s = this.act(x.a).skill, d = r.B.snap[k + 1][0] - r.B.snap[k][0]; if (d > 0) h.set(s, (h.get(s) || 0) + d) } }); return h })
    const w = own.map((o, i) => spent.map((h, j) => i === j ? 0 : [...o].reduce((t, s) => t + (own[j].has(s) ? 0 : h.get(s) || 0), 0))), val = o => { let t = 0; for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) t += w[o[a]][o[b]]; return t }
    let o = runs.map((r, i) => i), v = val(o); for (let more = true, n = 0; more && n < 50; n++) { more = false; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { if (i === j) continue; const q = o.slice(), [x] = q.splice(i, 1); q.splice(j, 0, x); const z = val(q); if (z > v + 60) { o = q; v = z; more = true } } } return o
  }
  /* Several ways to begin: the parts of several goals in different orders, or without one of them (the repair makes up for it with what this character has: often better than the plan of a new one). What a beginning is worth shows only after
     the superfluous steps are gone, a plan that looks a fifth longer at first can come out as the best. So each is made to fit and searched for a moment, the better half goes on, and so on until one is left. The others stay as lines for
     strive. lists: lists of blocks, say: gets every plan that is the best so far */
  derby(lists, secs, say = null) {
    const was = this.lines, l = []; let top = Infinity, sum = 0; for (let n = lists.length; ; n = Math.ceil(n / 2)) { sum += n; if (n < 2) break } const each = secs / sum, tell = p => { const s = this.score(p); if (s < 0.995 * top) { top = s; if (say) { say(p); this.slotsBy = null } } }
    const mix = this.mix, on = (z, d, first) => { const t = Date.now(); this.mix = [0, 0, 0, 1]; this.lines = z.S; z.S.begun = 9; if (d > 0.1) { const h = [this.score(z.p)], t1 = Date.now(); if (first) { z.p = this.forgo(z.p, 0.4 * d, () => {}).p; h.push(this.score(z.p)); z.p = this.brush(z.p, 0.6 * d) } else z.p = this.strive(z.p, d); h.push(this.score(z.p)); if (process.env.DLOG) console.log('  ', (z.g.nm || '').padEnd(16), first ? 'first' : 'again', d.toFixed(1) + ' s', h.map(x => (x / 3600).toFixed(1)).join(' > '), z.p.genes.length + ' blocks', first ? '' : Object.entries(this.lines.count).map(([m, c]) => m + ' ' + c[1].toFixed(1) + 's ' + (100 * c[2]).toFixed(1) + '%').join(', ')) } z.s = this.score(z.p); z.t += (Date.now() - t) / 1000; this.mix = mix; tell(z.p) }
    for (const g of lists) {
      this.lines = null; this.slotsBy = null; const t = Date.now(), z = { g, S: this.offer(), p: this.plan(this.stale(g, this.start_).map(x => ({ ...x }))), t: 0 }; this.due = t + 1000 * Math.max(3, 2 * each); let ok = false; try { ok = this.repair(z.p, l.length ? 3 * Math.min(...l.map(z => z.p.T)) : Infinity, 0, 400) } finally { this.due = 0 } if (!ok) continue
      if (!l.length) tell(z.p); l.push(z); on(z, each - (Date.now() - t) / 1000, true)
    } if (!l.length) { this.lines = was; return null }
    for (let r = l.slice(); r.length > 1;) { r.sort((a, b) => a.s - b.s); r = r.slice(0, Math.ceil(r.length / 2)); for (const z of r) on(z, each) }
    l.sort((a, b) => a.s - b.s); const S = this.lines = l[0].S; S.begun = 0; if (this.under) S.wait = l.filter(z => z.s < 1.4 * l[0].s).map(z => z.g); S.side.push(...l.slice(1).map(z => ({ p: z.p, n: 'seed', t: z.t, s: z.s, g: z.g, old: true }))); return l[0].p
  }

# p62f.py <js folder> (after p62e): medley: what has several recipes (Devil: five gems) is made of all of them, not of one whose search brings the others for nothing
import sys
J=sys.argv[1]; f=J+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""  /* A skill whose long steps have no tablet yet when Summoning""","""  /* What has several recipes (Devil: of Topaz, Sapphire, Ruby, Emerald or Diamond) and is made after one of them only, while the search for that one thing brings the others for nothing: as much as possible is made of what is left over of those, each recipe in a block of its own, and so
     much less of the one is gathered, the longest search first. Left over: what nothing in the plan uses any more. vain: the blocks that were tried, at which length of the plan */
  medley(p, end = Infinity, vain = this.mixed_ ||= new WeakMap()) {
    const T = this.T, K = this.kin_ ||= new Map(), dur = b => p.snap[b + 1][0] - p.snap[b][0], uses = (st, b, c, i) => { const r = this.at(this.ctx(st, b, c, []), st), q = r ? this.item(r, i) : 0; return q > 0 ? r.neg.map(n => [r.it[n], -r.iq[n] / q]) : null }      // uses: what one piece takes
    while (Date.now() < end) {
      let top = null; for (let k = 0; k < p.genes.length; k++) {
        const x = p.genes[k], u = x.u; if (x.k !== 'do' || x.a === 'AGI' || u[0] !== 'have' || Math.abs(vain.get(x) / p.T - 1) < 0.03) continue; const a = this.act(x.a), i = u[1]; if (a.kind !== 'artisan' || !a.out.length || a.out[0][0] !== i) continue
        if (!K.has(i)) K.set(i, T.acts.filter(b => b.key && T.tiers[b.key] && b.kind === 'artisan' && b.out.length && b.out[0][0] === i && b.inp && b.inp.length)); if (K.get(i).length < 2) continue
        const st = p.snap[k][1], N = p.snap[k + 1][1].items[i] - st.items[i], own = N > 1 ? uses(st, this.tier(st, x.a), x.c || 0, i) : null; if (!own) continue
        for (const [j, w] of own) for (let b = k - 1; b >= 0; b--) { const y = p.genes[b]; if (y.k !== 'do' || y.a === 'AGI' || y.u[0] !== 'have' || y.u[1] !== j || !(p.snap[b + 1][1].items[j] > p.snap[b][1].items[j] + 1e-9)) continue; if (dur(b) > 600 && !(top && top.t >= dur(b))) top = { t: dur(b), k, g: b, m: j, per: w, own, N }; if (p.snap[b][1].items[j] < 1) break }
      } if (!top) break; const { k, g, m, per, own, N } = top, x = p.genes[k], a = this.act(x.a), i = x.u[1], st = p.snap[k][1]; vain.set(x, p.T)
      const low = Float64Array.from(p.snap[p.genes.length][1].items); for (const [j, n] of this.goal.items) low[j] -= n; for (let b = p.genes.length - 1; b >= k; b--) { const z = p.snap[b][1].items; for (let j = 0; j < low.length; j++) if (z[j] < low[j]) low[j] = z[j] }
      const G = p.snap[g + 1][1].items[m] - p.snap[g][1].items[m], name = a.combos ? a.combos[x.c || 0].name : '', L = []; for (const b of K.get(i)) { if (b.key === x.a || !b.reqs.every(q => this.has(st, q))) continue; const c = name && b.combos ? Math.max(0, b.combos.findIndex(z => z.name === name)) : 0, w = uses(st, b, c, i); if (!w) continue; const z = w.filter(q => !own.some(o => o[0] === q[0])); if (z.length !== 1 || z[0][0] === m || L.some(o => o.j === z[0][0])) continue; const [j, v] = z[0]; L.push({ b, c, j, v, left: Math.max(0, low[j]), by: Math.max(0, p.snap[g + 1][1].items[j] - p.snap[g][1].items[j]) }) }
      const made = f => L.reduce((n, z) => n + Math.max(0, z.left - (1 - f) * z.by) / z.v, 0); if (!(made(1) > 0.02 * N)) continue; let lo = 0, hi = 1; if (G > Math.min(N, made(0)) * per) { for (let t = 0; t < 40; t++) { const f = (lo + hi) / 2; if ((1 - f) * G > Math.min(N, made(f)) * per) lo = f; else hi = f } } else hi = 0      // hi: the share of the search that is still needed
      const l = []; let n = st.items[i]; for (const z of L) { const y = Math.min(st.items[i] + N - n, Math.max(0, z.left - (1 - hi) * z.by) / z.v); if (y > 0.01 * N) l.push({ k: 'do', a: z.b.key, c: z.c, p: 1, u: ['have', i, n += y] }) } if (!l.length) continue
      const q = this.clone(p), y = p.genes[g]; q.genes = p.genes.slice(); q.genes.splice(k, 1, ...l, ...n < st.items[i] + N - 1e-6 ? [x] : []); if (hi > 0.01) q.genes[g] = { ...y, u: ['have', m, y.u[2] - (1 - hi) * G] }; else q.genes.splice(g, 1); for (const z of l) vain.set(z, p.T); if (this.repair(q, p.T, g, 40) && this.score(q) < this.score(p) - 1e-6) p = q
    } return p
  }
  /* A skill whose long steps have no tablet yet when Summoning""")
r("""if (!ok) return null
    return this.forgo(this.excess(q,""","""if (!ok) return null
    return this.forgo(this.excess(this.medley(q, Math.max(end, Date.now() + 800)),""")
r("""      if (S.jobs.has('zeal') && (S.rest === false ||""","""      if (S.mixed !== best && left > 0.2 && S.count.forgo) {      // what has several recipes is made of all that is there
        S.mixed = best; const p = this.medley(best, t + 1000 * Math.min(1.5, left)), s = this.score(p); if (s < was - 1e-6) { best = S.mixed = p; S.dry = 0 } if (Date.now() - t > 5 || s < was - 1e-6) { note('medley', was, this.score(best), t); if (log && s < was - 1) console.log('   medley', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      if (S.jobs.has('zeal') && (S.rest === false ||""")
open(f,'w').write(s); print('ok')

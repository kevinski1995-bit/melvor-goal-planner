import sys
d=sys.argv[1]
# 164: what has several recipes: the others are played as well
p=d+'/planner.js'; s=open(p).read()
def r(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:80])
    s=s.replace(old,new)
r("  ontrial(x, i) { if (!this.bold) return false;","  ontrial(x, i) { if (x && x === this.pinned_) return true; if (!this.bold) return false;")
open(p,'w').write(s)
p=d+'/search.js'; s=open(p).read()
r("""  /* step x with other tablets, all else (potion, gloves, consumables) as it is:""","""  /* What has several recipes (Bear: eight herbs) is made after the one that is the cheapest by price. A price does not know that a later block waits for the same herb, nor that another one grows on the plots meanwhile. So the others are played, six of them at most, the cheapest first, where most
     hangs on it first: what was gathered for the old recipe alone is left away, and the repair must not choose again (pinned_). tried: the blocks that were looked at, at which length of the plan. unforged_: there are more, the time was up */
  reforge(p, secs = 1, tried = this.reforged_ ||= new WeakMap()) {
    const T = this.T, K = this.kin_ ||= new Map(), end = Date.now() + 1000 * secs; this.unforged_ = false; if (!(p.snap.length > p.genes.length)) return p; for (;;) {
      const g = p.genes, S = p.snap, uses = (st, b, c, i) => { const r = this.at(this.ctx(st, b, c, []), st), q = r ? this.item(r, i) : 0; return q > 0 ? r.neg.map(n => [r.it[n], -r.iq[n] / q]) : null }; let top = null, n = 0; for (let k = 0; k < g.length; k++) {
        const x = g[k]; if (x.k !== 'do' || x.a === 'AGI' || Math.abs(p.T / tried.get(x) - 1) < 0.03) continue; const a = this.act(x.a), [w, to] = x.u[0] === 'sec' ? x.u.slice(3) : x.u; if (a.kind !== 'artisan' || !a.out.length || w !== 'have' && w !== 'mxp') continue; const i = a.out[0][0]; if (w === 'have' ? to !== i : to !== a.m) continue
        if (!K.has(i)) K.set(i, T.acts.filter(b => b.key && T.tiers[b.key] && b.kind === 'artisan' && b.out.length && b.out[0][0] === i && b.inp && b.inp.length)); if (K.get(i).length < 2) continue; const st = S[k][1], own = uses(st, this.tier(st, x.a), x.c || 0, i); if (!own) continue
        let t = S[k + 1][0] - S[k][0]; for (const [m] of own) { let q = st.items[m] - S[k + 1][1].items[m]; for (let b = k - 1; b >= 0 && q > 1e-6; b--) { const y = g[b], d = S[b + 1][1].items[m] - S[b][1].items[m]; if (y.k === 'do' && y.a !== 'AGI' && y.u[0] === 'have' && y.u[1] === m && d > 0) { t += (S[b + 1][0] - S[b][0]) * Math.min(1, q / d); q -= d } } }
        if (t > 60) { n++; if (!(top && top.t >= t)) top = { t, k, x, i, own, mx: w === 'mxp' ? to : -1 } }
      } if (!top) break; if (Date.now() >= end) { this.unforged_ = true; break } const { k, x, i, own, mx } = top, a = this.act(x.a), st = S[k][1], N = S[k + 1][1].items[i] - st.items[i], name = a.combos ? a.combos[x.c || 0].name : '', L = []; tried.set(x, p.T)
      for (const b of K.get(i)) { if (b.key === x.a || mx >= 0 && b.m !== mx || !b.reqs.every(q => this.has(st, q))) continue; const c = name && b.combos ? Math.max(0, b.combos.findIndex(z => z.name === name)) : 0, w = uses(st, b, c, i); if (!w) continue; let v = 0; for (const [j, q] of w) if (!own.some(z => z[0] === j)) { const m = q * N - (this.leaf[j] && this.farm !== null ? this.plotted(st, j, S[k][0]) : st.items[j]); if (m > 0) v += this.fairly(p, st, j, m) } L.push([v, b, c, w]) }
      let best = null; for (const [, b, c, w] of L.sort((a, b) => a[0] - b[0]).slice(0, 6)) {
        const y = { ...x, a: b.key, c }, l = g.slice(), gone = new Set(); delete y.h; let from = k; for (const [m] of own) { let q = st.items[m] - S[k + 1][1].items[m]; if (!(q > 1e-9) || w.some(z => z[0] === m)) continue; const R = []; for (let b = k - 1; b >= 0 && q > 1e-9; b--) { const z = l[b], d = S[b + 1][1].items[m] - S[b][1].items[m]; if (z.k !== 'do' || z.a === 'AGI' || z.u[0] !== 'have' || z.u[1] !== m || !(d > 0)) continue; const t = Math.min(q, d); R.push([b, d, t]); q -= t } let sum = 0; for (const [b, d, t] of R.reverse()) { sum += t; from = b < from ? b : from; if (d - t < 0.01 * d) gone.add(b); else l[b] = { ...l[b], u: ['have', m, l[b].u[2] - sum] } } }
        l[k] = y; const q = this.clone(p); q.genes = l.filter((_, n) => !gone.has(n)); this.pinned_ = y; try { if (this.repair(q, best ? best.T : p.T, from, 60) && this.score(q) < this.score(best || p) - 1e-6) { best = q; tried.set(y, q.T) } } finally { this.pinned_ = null } if (Date.now() > end + 500) break
      } if (best) p = best
    } return p
  }
  /* step x with other tablets, all else (potion, gloves, consumables) as it is:""")
r("""      if (S.mixed !== best.genes && left > 0.2 && S.count.forgo) {      // what has several recipes is made of all that is there""","""      if (S.forged !== best.genes && left > 0.3 && S.count.forgo && best.T > 3.6e4 && thrives('reforge', 0.015, 0.2)) {      // what has several recipes: is there a better one than the cheapest?
        const p = this.reforge(best, Math.min(1, left)), s = this.score(p); if (s < was - 1e-6) { best = p; S.dry = 0 } if (!this.unforged_) S.forged = best.genes; note('reforge', was, this.score(best), t); if (log && s < was - 1) console.log('   reforge', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); if (Date.now() - t > 5 || s < was - 1e-6) continue
      }
      if (S.mixed !== best.genes && left > 0.2 && S.count.forgo) {      // what has several recipes is made of all that is there""")
r("""mixed: [4, (p, s) => this.medley(p, Date.now() + 1000 * s)] } : {},""","""mixed: [4, (p, s) => this.medley(p, Date.now() + 1000 * s)] } : {}, reforge: [4, (p, s) => this.reforge(p, s)],""")
open(p,'w').write(s)
print('ok')

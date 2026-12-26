# p39q.py <js dir>: move `r` of vends: blocks for money before big purchases of material go all at once, the material is bought in rounds (parcel)
import sys
D = sys.argv[1]
def rep(f, a, b, n=1):
    p = D + '/' + f; s = open(p).read(); assert s.count(a) == n, (f, s.count(a), a[:60]); open(p, 'w').write(s.replace(a, b))
rep('search.js', "return L.concat(this.thrifty(p, M)).sort((a, b) => b[0] - a[0])", "return L.concat(this.thrifty(p, M), this.parcels(p, M)).sort((a, b) => b[0] - a[0])")
rep('search.js', "  /* A big purchase has to be earned beforehand,", """  /* Material for a long block that comes back as goods (parcel, planner.js) needs no block for money of its own but a small start. So the blocks for money (M, as in vends) get as much shorter as is possible when all such material is paid little by little, all of them at once: one purchase alone is no use when the next one needs the same money again. Changes of plan p as in vends */
  parcels(p, M) {
    const g = p.genes, N = g.length, S = p.snap, F = S.map(z => this.funds(z[1])), price = new Map(), L = [], sure = p.T * 2e-5 + 5; M = M.filter(z => g[z[0]].u[0] === 'gp' && z[3] > 0.2 * sure)
    if (M.length) for (let k = 0; k < N; k++) {
      const x = g[k], c = F[k] - F[k + 1]; if (x.k !== 'item' || !(x.n > 20) || !(c > 1e5) || this.gearItem[x.i] || this.eqItem[x.i]) continue; const i = x.i; let n = S[k + 1][1].items[i] - S[k][1].items[i], u = 0, R = 0; if (!(n > 20)) continue; const each = c / n
      for (let z = k + 1; z < N && u < 0.95 * n; z++) { const d = S[z][1].items[i] - S[z + 1][1].items[i]; if (!(d > 0)) { if (d < 0) { if (g[z].k !== 'item') break; n -= d } continue } if (g[z].k !== 'do') continue; u += d; R += Math.max(0, F[z + 1] - F[z]) } if (R > 0.4 * each * u) price.set(i, Math.max(price.get(i) || 0, each))
    }
    if (!price.size) return L
    const W = F.slice(), need = new Float64Array(N + 1); W[N] -= this.goal.gp || 0      // W: money when the material that is used up later is not paid yet, less a share of it to start with
    for (const [i, c] of price) { const tied = new Float64Array(N + 1); let low = Infinity; for (let z = N; z >= 0; z--) { const q = S[z][1].items[i]; low = Math.min(low, q); tied[z] = (q - low) * c } for (let z = 0; z <= N; z++) if (tied[z] > 0) { let e = z, top = 0; while (e <= N && tied[e] > 0) top = Math.max(top, tied[e++]); for (; z < e; z++) { W[z] += tied[z]; need[z] += top } } }
    const drop = new Set(), goes = x => x.u[0] === 'xp' ? x.u[1] : x.u[0] === 'sec' && x.u[3] === 'xp' ? x.u[4] : -1; let from = -1, was = null      // blocks that were cut into parts before are put together again: the repair cuts them anew
    g.forEach((x, k) => { if (x.k === 'item' && price.has(x.i)) return; if (x.k !== 'do' || x.a === 'AGI' || goes(x) < 0 || !(this.act(x.a).inp || []).some(y => price.has(y[0]))) { was = null; return } if (!was || was.a !== x.a || (was.c || 0) !== (x.c || 0) || goes(was) !== goes(x)) from = k; else if (x.u[0] === 'xp') for (let z = from; z < k; z++) drop.add(g[z]); was = x })
    for (const f of [0.08, 0.25]) {
      const W1 = W.map((w, z) => w - f * need[z]), l = []; let t = 0; for (const [k, v, d, c] of M.slice().sort((a, b) => b[3] / b[1] - a[3] / a[1])) { let y = v; for (let z = k + 1; z <= N && y > 0; z++) y = Math.min(y, W1[z]); if (!(y > 0.02 * v) || !(y / v * c > 0.2 * sure)) continue; for (let z = k + 1; z <= N; z++) W1[z] -= y; l.push([k, y, v]); t += y / v * c }
      if (!(t > 2 * sure) || L.some(z => Math.abs(z[0] - t) < 0.02 * t)) continue; const cut = new Map(l.map(z => [g[z[0]], z])), at = new Map(g.map((x, k) => [x, k])); L.push([t, 'r' + f + '|' + l.map(z => g[z[0]].a.split(':').pop() + z[1].toPrecision(2)).join('|').slice(0, 80), h => {
        let a = -1, less = 0; const o = []; h.forEach((x, k) => { const z = cut.get(x); if (drop.has(x)) { if (a < 0) a = k; return } if (z) { less += z[1]; if (a < 0) a = k; if (z[1] > 0.98 * z[2]) return } o.push(less > 0 && x.k === 'do' && x.u[0] === 'gp' ? { ...x, u: ['gp', x.u[1], Math.max(1, x.u[2] - less)] } : x) }); h.length = 0; for (const x of o) h.push(x); return a
      }, 200])
    } return L
  }
  /* A big purchase has to be earned beforehand,""")

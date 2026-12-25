import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
rep("     3. gloves with charges for the last part of a long block, paid with such goods, and less of what that part no longer uses up */",
    "     3. gloves with charges for the last part of a long block, paid with such goods, and less of what that part no longer uses up;  4. money is tied up for less long (thrift) */")
rep("    } return L.sort((a, b) => b[0] - a[0])\n  }\n  /* Without more room in the pool",
"""    } return L.concat(this.thrift(p, M)).sort((a, b) => b[0] - a[0])
  }
  /* A big purchase has to be earned beforehand, in blocks for money, though much of it may come back with the goods that are made of it, and more money may come in by itself later on. So the material is bought in parts, each paid by the goods of the one before, or
     the purchase, with the block that uses it up, waits until there is money anyway. The blocks for money before it (M, as in vends) get that much shorter. Changes of plan p as in vends */
  thrift(p, M) {
    const g = p.genes, N = g.length, S = p.snap, L = [], F = S.map(z => this.funds(z[1])), low = F.slice(), sure = p.T * 2e-5 + 5; for (let k = N - 1; k >= 0; k--) low[k] = Math.min(low[k], low[k + 1])
    const cuts = (k, q) => {      // which blocks for money before block k earn q GP less without leaving a purchase in between short, the ones that cost most for it first: [seconds saved, GP, change]
      const l = [], F1 = F.slice(0, k + 1); let t = 0, sum = 0; for (const [m, v, d, c] of M.filter(z => z[0] < k && z[3] > 0).sort((a, b) => b[3] / b[1] - a[3] / a[1])) { if (!(q - sum > 1e5)) break; let y = Math.min(q - sum, v); for (let j = m + 1; j <= k; j++) y = Math.min(y, F1[j]); if (!(y > 0.02 * v)) continue; for (let j = m + 1; j <= k; j++) F1[j] -= y; sum += y; t += y / v * c; l.push([g[m], y, v, d]) }
      return [t, sum, h => { let a = N; for (const [x, y, v, d] of l) { const n = h.indexOf(x), f = y / v; if (n < 0) continue; a = Math.min(a, n); if (f > 0.98) h.splice(n, 1); else h[n] = x.u[0] === 'gp' ? { ...x, u: ['gp', x.u[1], x.u[2] - y] } : this.bit(x, d * (1 - f)) } return a }]
    }
    for (let k = 0; k < N; k++) {
      const x = g[k], c = F[k] - F[k + 1]; if (x.k !== 'item' && x.k !== 'buy' || !(c > 1e6)) continue; let j = -1, R = 0
      if (x.k === 'item') { const i = x.i, a = S[k][1].items[i], n = S[k + 1][1].items[i] - a; if (!(n > 1)) continue; for (let z = k + 1; z < N && S[z][1].items[i] > a + 0.05 * n; z++) if (S[z][1].items[i] - S[z + 1][1].items[i] > 0.85 * n) { j = z; break } if (j < 0 || g[j].k !== 'do' || !/^(sec|xp|mxp)$/.test(g[j].u[0]) || this.earns(g[j].u)) continue; R = Math.max(0, F[j + 1] - F[j])
        const d = S[j + 1][0] - S[j][0]; for (const m of [2, 3, 4, 6, 8]) { const [t, q, cut] = cuts(k, Math.min(R * (m - 1) / m, low[j + 1])); if (t > sure && d / m > 600) L.push([t, 'p' + k + '|' + m + '|' + c.toPrecision(3), h => { const y = h.indexOf(g[j]), z = h.indexOf(x), o = [], one = { ...x, n: a + (x.n - a) / m }; for (let e = 0; e < m; e++) o.push(e ? { ...one } : one, e < m - 1 || g[j].u[0] === 'sec' ? this.bit(g[j], d / m) : g[j]); h.splice(y, 1, ...o); h.splice(z, 1); return Math.min(z, cut(h)) }, 150]) } }
      let least = Infinity, top = 0; const best = []; for (let z = k + 1; z < N; z++) {      // moved behind block z
        least = Math.min(least, z <= j ? F[z + 1] + c : F[z + 1] + c - R); if (z <= j) continue; const q = Math.min(least, F[z + 1] - R, low[z + 1]); if (q > 1.15 * top + 1e6) { top = q; best.push([q, z]) } }
      for (const [q0, z] of best.slice(-3)) { const [t, q, cut] = cuts(k, q0); if (!(t > (x.k === 'buy' ? 5 : 1) * sure)) continue; const e = g[z], mv = j < 0 ? [x] : [x, g[j]]; L.push([x.k === 'buy' ? 0.5 * t : t, 'l' + k + '|' + z + '|' + c.toPrecision(3), h => { const y = h.indexOf(e); h.splice(y + 1, 0, ...mv.map(o => ({ ...o }))); const a = h.indexOf(x); for (const o of mv) h.splice(h.indexOf(o), 1); return Math.min(a, cut(h)) }, 150]) }
    } return L
  }
  /* Without more room in the pool""")
open(f,'w').write(s)

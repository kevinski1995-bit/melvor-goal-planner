# p39p.py <js dir>: `parcel`: material that costs more than there is gets bought in parts when what is made of it pays for a good part of more (first plans and repairs); used by the move `r` of vends (p39q)
import sys
D = sys.argv[1]
def rep(f, a, b, n=1):
    p = D + '/' + f; s = open(p).read(); assert s.count(a) == n, (f, s.count(a), a[:60]); open(p, 'w').write(s.replace(a, b))
rep('planner.js', "        const x = g[k], p = g[k - 1]; if (x.k === 'glove') { let r = k + 1;", "        if (g[k].k === 'item' && this.parcel(pl, k, st, amt)) return k\n        const x = g[k], p = g[k - 1]; if (x.k === 'glove') { let r = k + 1;")
rep('planner.js', "  /* does a pack of gloves i bring more", """  /* The material bought in block k costs amt GP more than there are, and what is made of it brings a good part of its price back: only as much as there is money for, or a first share that is enough to go on from, then what is made of that, and the rest asks for itself again. (15M GP for 74'000 hides at once took 15 h of potions; the bodies made of the first 3 % of the hides pay for the next ones) */
  parcel(pl, k, st, amt) {
    const g = pl.genes, x = g[k]; let row = false; if (!(x.n > 20) || this.gearItem[x.i] || this.eqItem[x.i]) return false; const uses = z => z.k === 'do' && z.a !== 'AGI' && (this.act(z.a).inp || []).some(q => q[0] === x.i); let j = k + 1; while (j < g.length && j < k + 20 && !uses(g[j]) && !(g[j].k === 'item' && this.shop.get(g[j].i)?.[4].some(q => q[0] === x.i))) j++; const y = g[j]; if (!y || !uses(y)) return false
    if (g.slice(k + 1, j).some(z => z.k === 'do')) { g.splice(j, 0, x); g.splice(k, 1); return true }      // (other blocks come first: there is time until then)
    for (let z = j - 1; z > k; z--) if (g[z].k === 'item' && g[z].i === x.i) { if (g[z].n > g[k].n) g[k] = { ...x, n: g[z].n }; g.splice(z, 1); j--; row = true } if (row) return true      // (several purchases of it in a row are one)
    const a = this.tier(st, y.a), u = y.u, own = this.earns(u); if (a.kind === 'combat' || !/^(xp|mxp|have|sec|gp|pool)$/.test(u[0]) ) return false
    const f = this.funds(st), have = st.items[x.i], need = x.n - have, [, gp, q0, , cost] = this.shop.get(x.i), c = cost.reduce((s, [j, z]) => s + (this.mat[j] || 0) * z, gp) * need / q0; if (!(need > 20) || !(c > f) || !(c * (this.cg_ ?? this.cg) > 1200)) return false      // (amt may be more than that: all that is needed until the next block for money)
    const r = this.rec(st, a, y.c || 0, this.gearFor(st, a, y.c || 0, u)); if (!r) return false; const P = this.prices(st); let v = 0, use = 0; for (let n = 0; n < r.n; n++) { const i = r.it[n], q = r.iq[n]; if (i === x.i) use = -q; else if (q > 0 && (own || this.enough[i] < st.items[i] + 600 * q)) v += q * P[i] }
    if (!(use > 0)) return false; const all = u[0] === 'sec' ? u[2] : u[0] === 'xp' ? (u[2] - st.xp[u[1]]) / Math.max(1e-9, this.xpr(a, r, u[1])) : u[0] === 'have' ? (u[2] - st.items[u[1]]) / Math.max(1e-9, this.item(r, u[1])) : Infinity      // seconds that block y takes
    if (use * all < 0.7 * need) { const n = Math.ceil(have + 1.03 * use * all); if (!(n > have + 1)) return false; g[k] = { ...x, n }; return true }      // (a good part of it is for later blocks: they ask for it themselves)
    const back = v * need / (use * c), D = need / use, N = 8; if (!(back > 0.4) || !(D > 1500)) return false      // back: what comes back of each GP;  D: seconds that all of it lasts
    const low = Math.abs(back - 1) < 1e-3 ? 1 / N : (back - 1) / (back ** N - 1), s = Math.max(low, 600 / D, 0.965 * f / c); if (!(s < 1 - 600 / D)) return false; const d = 0.985 * s * D; if (all < d + 300) return false
    let e; if (u[0] === 'xp') e = { ...y, u: ['xp', u[1], st.xp[u[1]] + d * this.xpr(a, r, u[1])] }; else { e = this.bit(y, d); if (u[0] === 'sec') g[j] = this.bit(y, u[2] - d) }
    g[k] = { ...x, n: Math.floor(have + need * s) }; g.splice(j, 0, e); return true
  }
  /* does a pack of gloves i bring more""")
rep('planner.js', "let l = this.justly(pl, st, this.src(st, 'gp'), amt - this.funds(st), (a, r) => this.value(r), ['gp', 0, 1]);", "let l = this.justly(pl, st, this.src(st, 'gp'), amt - this.funds(st), (a, r) => this.value(r), ['gp', 0, 1]); if (x.k === 'item') { const e = l.filter(y => !(y[0].inp || []).some(z => z[0] === x.i)); if (e.length) l = e }      // (what is made of it would ask for the same purchase first)\n       ")

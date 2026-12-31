#!/usr/bin/env python3
"""p86e.py <js folder>: Denkfehler 66, the place where it happened: recast weighs all the ways to the same result by the prices of the plan of origin, and counted for the block's own way every herb that is not in the bank as missing: 88'000 that
grow on the plots until then, though only 9'000 are really missing. Now what is missing is what the plan lacks, and the plots count. If another way wins all the same though it is the slower one, it is only for the part that is missing."""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("for (const z of r.neg) { const i = r.it[z], m = -r.iq[z] * t - Math.max(0, st.items[i] - (held.get(i) || 0)); if (m > 0 && !free.includes(i)) s +=",
 "for (const z of r.neg) { const i = r.it[z], m = i === what && a.key === x.a && this.fresh_ ? Math.min(amt, -r.iq[z] * t) : -r.iq[z] * t - Math.max(0, (this.farm !== null && this.leaf[i] && this.fresh_ ? grown(i) : st.items[i]) - (held.get(i) || 0)); if (m > 0 && !free.includes(i)) s +="),
("    const usual = (i, m) => this.fairly(pl, st, i, m), cost = (a, c, price = usual) =>",
 "    const crops = new Map(), grown = i => { let n = crops.get(i); if (n === undefined) crops.set(i, n = this.plotted(st, i, t0)); return n }      // (herbs: with what the plots bring until then)\n    const usual = (i, m) => this.fairly(pl, st, i, m), cost = (a, c, price = usual) =>"),
("if (e) return ins([e]); const y = this.recast(pl, k, st, what, amt); if (y) { g[k] = y; return k } }",
 "if (e) return ins([e]); const x = g[k], y = this.recast(pl, k, st, what, amt); if (y) { const h = this.fresh_ && pl.from ? this.halved(st, x, y, what, amt) : null; if (h) { g.splice(k, 1, ...h); return k } g[k] = y; return k } }"),
("  barren(pl, k) { const g = pl.genes, x = g[k];",
"""  /* Block x lacks amt of item i, block y brings the same result without it, but takes longer: x as far as the material lasts and y for the rest, or y first where the item grows on the plots meanwhile. null: too little of it is there */
  halved(st, x, y, i, amt) {
    const u = x.u; if (u[0] !== 'xp' && u[0] !== 'have' && u[0] !== 'mxp' || y.u[0] !== u[0] || x.a === 'AGI' || y.a === 'AGI') return null; const a = this.act(x.a), b = this.act(y.a), of = u[0] === 'xp' ? st.xp : u[0] === 'have' ? st.items : st.mxp, S = of[u[1]], w = u[2] - S; if (a.kind === 'combat' || b.kind === 'combat' || !(w > 0)) return null
    const pace = (a, c) => { const r = this.rec(st, a, c || 0, NOGEAR); if (!r || typeof r === 'string') return [0, 0]; let q = 0; for (const n of r.neg) if (r.it[n] === i) q -= r.iq[n]; return [u[0] === 'xp' ? this.xpr(a, r, u[1]) : u[0] === 'have' ? this.item(r, u[1]) : r.mxp, q] }, [v, q] = pace(a, x.c), [v2] = pace(b, y.c); if (!(q > 0) || !(v > v2)) return null
    const gone = amt / Math.max(amt, w / v * q); if (!(gone < 0.7)) return null; const f = Math.min(0.75, 1.02 * gone), at = z => [u[0], u[1], S + z * w, ...u.slice(3)]; return this.leaf[i] ? [{ ...y, u: at(f) }, x] : [{ ...x, u: at(1 - f) }, y]
  }
  barren(pl, k) { const g = pl.genes, x = g[k];"""),
])
print('p86e ok')

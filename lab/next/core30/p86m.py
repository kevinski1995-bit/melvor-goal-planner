#!/usr/bin/env python3
"""p86m.py <js folder>: Denkfehler 70: a timed Herblore step ran out of its herbs a few seconds before its end (the stock is a few pieces smaller than planned) and had the plots grow some more. A field of a herb that hardly yields anything took the place of 850 Poraxx Herbs for the step behind it, and these were
stolen from the Merchant then (2 to 3 hours of 30). Where a herb is missing, timed steps before it end when their own herbs are used up, if the plots took on other work for their last part"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("  /* pieces of herb i at time t with all that the plots can give by then:","""  /* Herb i is missing at block k: timed steps before it that ran out of their own herbs and had the plots grow a few more of another kind for their last part end there now, where the same plots bring clearly more of herb i. Returns the first block that was changed, or -1 */
  weeded(pl, k, st, i) {
    const F = this.farm, z = F.of.get(i), g = pl.genes, S = pl.snap, t = S[k][0]; if (!z || !st.fm) return -1; const rate = (z, st) => { const n = st.fm.n[z.j]; this.tended(z, n + 1); return (z.Y[n + 1] - z.Y[n]) / z.S[n] }, best = rate(z, st), cut = new Map()
    for (let o = st.fm.o, m = 0; o && m < 60; o = o[0], m++) {
      const at = o[6] - this.past; if (o[1] === i || !(at >= 0) || o[4] - this.past + z.S[st.fm.n[z.j]] > t || !(o[5] - this.past > 0)) continue; let lo = 0, hi = k; while (hi - lo > 1) { const q = (lo + hi) >> 1; if (S[q][0] <= at + 1e-6) lo = q; else hi = q } const x = g[lo], a = x.k === 'do' && x.u[0] === 'sec' && !x.pin && x.a !== 'AGI' ? this.act(x.a) : null
      if (!a || !(a.inp || []).some(q => q[0] === o[1])) continue; const own = S[lo][1].items[o[1]], y = F.of.get(o[1]); if (!(o[3] <= 8 || o[2] < 0.35 * (own + o[2])) || !(best > 1.5 * rate(y, S[lo][1]))) continue; const d = at - S[lo][0]; if (!(cut.get(lo) <= d)) cut.set(lo, d)
    }
    let low = -1; for (const [b, d] of [...cut].sort((p, q) => q[0] - p[0])) { const x = g[b]; if (!(d < x.u[2])) continue; if (d > 5) g[b] = { ...x, u: ['sec', x.u[1], 0.999 * d, ...x.u.slice(3)] }; else g.splice(b, 1); low = b } return low
  }
  /* pieces of herb i at time t with all that the plots can give by then:"""),
("      case 'item': {\n        if (this.fresh_ && g[k] && amt * Math.min(BIG, this.unit(what)) > 600 && !(g[k].k === 'do'","      case 'item': {\n        if (this.farm !== null && this.leaf[what]) { const y = this.weeded(pl, k, st, what); if (y >= 0) return y }\n        if (this.fresh_ && g[k] && amt * Math.min(BIG, this.unit(what)) > 600 && !(g[k].k === 'do'"),
])
print('p86m ok')

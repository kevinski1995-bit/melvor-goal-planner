# p27a.py <js dir with p26z>: gloves: a block that collects something gets shorter, the experience it no longer brings has to come from elsewhere; money for several new purchases in a row is made at once
import sys
D=sys.argv[1]
s=open(D+'/search.js').read()
def one(a,b):
    global s
    assert s.count(a)==1, (s.count(a), a[:90]); s=s.replace(a,b)
one("gain = b => { const t = Math.min(d / w, b * t1); return t * (w - 1) * work - Math.max(0, b * price - pot) * cost.gp }",
    "side = /^(xp|mxp|pool|goal)$/.test(x.u[0] === 'sec' ? this.meant(x.u)[0] : x.u[0]) ? null : this.xpr(a, r0, a.skill), lost = t => side === null ? 0 : trained.has(a.skill) ? 0.9 * t : this.eased(p, j, a.skill, side * t, true), gain = b => { const t = Math.min(d / w, b * t1) * (w - 1); return t * work - lost(t) - Math.max(0, b * price - pot) * cost.gp }")
open(D+'/search.js','w').write(s)
s=open(D+'/planner.js').read()
one("let k = z.k; while (k < g.length && !at.has(g[k])) k++; if (k >= g.length) return","let k = z.k, bill = 0; while (k < g.length && !at.has(g[k])) { if (money && k > z.k && g[k].k === 'glove') bill += this.glovePrice(pl.snap[Math.min(z.k, pl.snap.length - 1)][1], g[k].i); k++ } z.amt += bill; if (k >= g.length) return      // bill: packs of charges right behind it that are new, too")
open(D+'/planner.js','w').write(s)

#!/usr/bin/env python3
"""p86b.py <js folder>: Denkfehler 66. A plan of a running game is made over and a long step lacks a part of its material (9'000 of 94'000 Pigtayle Herbs for Herblore 90, because the rest of the plan stole two hours less for GP): the whole
step was done in another way that needs none of it, 47 instead of 20 h. Now the step goes as far as the material lasts, and only the rest of its result comes in the other way (partway). With herbs of the plots the other way goes first,
they grow meanwhile."""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("          if (t > 7200) { const id = i + '|' + u[0] + '|' + u[1], old = this.alt_?.get(id)",
"""          if (t > 1800 && this.fresh_ && pl.from) { const y = this.partway(pl, st, x, i, amt, w, l, t); if (y) { g.splice(k, 1, ...y); return k } }
          if (t > 7200) { const id = i + '|' + u[0] + '|' + u[1], old = this.alt_?.get(id)"""),
("  barren(pl, k) { const g = pl.genes, x = g[k];",
"""  /* Block x of a plan that is made over lacks amt of item i (t seconds to get it), and most of what it uses up is there. l: the ways to the same result, w of it is missing. The block goes as far as the material lasts and the rest comes in
     the quickest other way, if that costs less than getting more of it. Material from the plots: the other way goes first, it grows meanwhile. Each block of the old plan is parted like that twice at most. Returns the two blocks or null */
  partway(pl, st, x, i, amt, w, l, t) {
    const a = this.act(x.a), u = x.u; if (u[0] !== 'xp' && u[0] !== 'have' || !(w > 0) || x.h || a.kind === 'combat' || a.kind === 'course') return null; const r = this.rec(st, a, x.c || 0, NOGEAR); if (!r || typeof r === 'string') return null
    let q = 0; for (const n of r.neg) if (r.it[n] === i) q -= r.iq[n]; const v = u[0] === 'xp' ? this.xpr(a, r, u[1]) : this.item(r, u[1]); if (!(q > 0) || !(v > 0)) return null; const own = w / v, gone = amt / Math.max(amt, own * q); if (!(gone < 0.7)) return null
    const id = x.a + '|' + i, M = pl.from.partway_ ||= new Map(); if ((M.get(id) || 0) >= 2) return null
    let b = null, c = Infinity; for (const z of l) { if (z[0].key === x.a || z[0].kind === 'combat' || !z[2].every(y => this.has(st, y)) || this.takes(st, z, i)) continue; const s = z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], w * gone) : 1); if (s < c) { c = s; b = z } }
    if (!b || !(gone * Math.max(0.1 * own, w * c - own) < 0.8 * t)) return null; M.set(id, (M.get(id) || 0) + 1)
    const f = Math.min(0.75, 1.02 * gone), S = u[0] === 'xp' ? st.xp[u[1]] : st.items[u[1]], at = z => [u[0], u[1], S + z * w, ...u.slice(3)], y = this.do(b, u, x); return this.leaf[i] ? [{ ...y, u: at(f) }, x] : [{ ...x, u: at(1 - f) }, y]
  }
  barren(pl, k) { const g = pl.genes, x = g[k];"""),
])
print('p86b ok')

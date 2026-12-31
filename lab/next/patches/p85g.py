#!/usr/bin/env python3
"""p85g.py <js folder>: Denkfehler 63 and 64.
63: tablets of the Pig from cooked Manta Rays looked nearly free in a plan that is made over, because an earlier part of it had brought some on the side (13 s apiece, while fishing with Octopus and Pig). But the repair knew no way to more
of them than cooking, which asks for Cooking 85: 70 h of training for 1'000 fish. Now (a) what came on the side counts with that price only where the repair knows that way, too, and (b) it knows it: fishing with Octopus and Pig is a way to
cooked fish (three of four come out of the water cooked).
64: herbs that a step lacks although the plots have given all they could: the theft of more of them had to bring the stock up to a number that the plots reach alone, so it did nothing, and ten to fifteen rounds of a tenth more each followed."""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("      for (const [b, c, g, n] of this.bygems(l)) {      // (the gloves",
"""      for (const [b, c] of this.bycook(l)) {      // (what is cooked already when it is caught)
        const rq = [...b.reqs, ...b.combos[c].reqs].filter(q => !this.has(st, q)), r = { ...this.at(this.ctx(s2, b, c, []), s2) }, r0 = this.at(this.ctx(s2, b, 0, []), s2), L = []; for (let n = 0; n < r.n; n++) if (r.iq[n] > 0 && r.iq[n] > 3 * Math.max(0, this.item(r0, r.it[n]))) L.push([r.it[n], r.iq[n]])
        if (L.length) R.push([b, rq, { ...r, xp: 0, xp2: [], marks: [], mxp: 0, gp: Math.min(0, r.gp), rare: 0 }, 0, c, L]) }
      for (const [b, c, g, n] of this.bygems(l)) {      // (the gloves"""),
("  bycoal(l) { const m = this.coals_ ||= new Map();",
"""  bycook(l) { const m = this.broils_ ||= new Map(); let o = m.get(l); if (!o) { o = []; for (const n of l) { const a = this.T.acts[n], c = a.kind === 'gather' && a.combos ? a.combos.findIndex(c => !c.pot && !c.use.length && !c.cons.length && c.mods.some(z => z[0] === 'fishingCookedChance')) : -1; if (c > 0) o.push([a, c]) } m.set(l, o) } return o }
  bycoal(l) { const m = this.coals_ ||= new Map();"""),
("for (const [k, w] of R.get(i) || []) { if (S[k][0] > t0 + 3600) break; if (w < p) p = w }",
 "let F = null; for (const [k, w] of R.get(i) || []) { if (S[k][0] > t0 + 3600) break; if (w < p && (F ||= this.src(st, 'item', i)).some(z => z[0].key === B.genes[k].a && (!z[3] || z[3] === (B.genes[k].c || 0)) && z[1] <= 10 * w)) p = w }"),
("        const have = st.items[i], over = []; for (let p = k - 1;",
 "        const have = this.farm !== null && !own && this.leaf[i] ? this.plotted(st, i, pl.snap[k][0]) : st.items[i], over = []; for (let p = k - 1;"),
("  /* seconds for the material that block p lacks for n more of item i:",
"""  /* pieces of herb i at time t with all that the plots can give by then: a step that asks for a stock gets it from them first */
  plotted(st, i, t) { const s = this.copy(st); this.reap(s, i, 1e12, t + this.past); return s.items[i] }
  /* seconds for the material that block p lacks for n more of item i:"""),
])

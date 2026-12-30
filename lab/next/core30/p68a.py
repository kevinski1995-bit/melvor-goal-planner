# p68a.py <js folder> (after p67e): a step that wears gloves with charges buys the next pair by the way as soon as they are worn out and the GP are there (this.refills, newpair); half the blocks of long plans were such purchases. A step that earns GP itself goes on
# without them until there is enough for a pair. Only a pair that cannot be paid at all is still a block of its own, with the money before it
import sys
d=sys.argv[1]
def patch(n,l):
    f=d+'/'+n; s=open(f).read()
    for a,b in l:
        assert s.count(a)==1,(n,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
patch('core.js',[("this.byway = new Set(","this.refills = T.refills !== false; this.byway = new Set(")])
patch('planner.js',[
("    let sec = 0, n = 0, g0 = -1, g1 = -1, g2 = -1, gear = [], ctx = null, eq = null,","    let broke = 0, sec = 0, n = 0, g0 = -1, g1 = -1, g2 = -1, gear = [], ctx = null, eq = null,"),
("      let have = -1; this.prices(st); if (u[0] === 'gp') { have = this.funds(st);","      let have = -1; this.prices(st); if (broke && this.funds(st) >= broke) { broke = 0; ctx = null; if (gone) { gone.delete(a.combos[g.c].use.find(i => this.glove.has(i))); lastA = null } else ci = g.c || 0 } if (u[0] === 'gp') { have = this.funds(st);"),
("if (gone) ci = this.what(st, a, g.c, gone, u); else if (!combat) for (const q of a.combos[ci].reqs) this.need(st, q, k); ctx = null; lastA = a }",
 """if (gone) { const i = this.refills && g.c && a.combos[g.c].gl && !this.earns(u) ? a.combos[g.c].use.find(i => this.glove.has(i)) : undefined; if (i !== undefined && !gone.has(i) && st.items[i] < 1) { const z = this.newpair(st, a, g.c, i, u, sec, chg); if (z !== 1) { gone.add(i); broke = z ? z[1] : 0 } } ci = this.what(st, a, g.c, gone, u) } else if (!combat) for (const q of a.combos[ci].reqs) if (!(this.refills && q[0] === 2 && this.glove.has(q[1]))) this.need(st, q, k); ctx = null; lastA = a }"""),
("        if (gone && ci) { const i = this.supplies(a, ci).find(i => !(st.items[i] > 1e-9)); if (i !== undefined) { gone.add(i); ci = this.what(st, a, g.c, gone, u); ctx = null; continue } }",
 "        if (gone && ci) { const i = this.supplies(a, ci).find(i => !(st.items[i] > 1e-9)); if (i !== undefined) { if (this.refills && this.glove.has(i) && !this.earns(u)) { const z = this.newpair(st, a, ci, i, u, sec, chg); if (z === 1) continue; broke = z ? z[1] : 0 } gone.add(i); ci = this.what(st, a, g.c, gone, u); ctx = null; continue } }"),
("        for (const i of c.use) if (st.items[i] < 1) { const e = new Short(k, 'glove', i); e.at = st; e.sec = sec; throw e }",
 """        let bare = -1; for (const i of c.use) if (st.items[i] < 1) { const z = this.refills && !gone ? this.newpair(st, a, ci, i, u, sec, chg) : null; if (z === 1) continue; if (z) { bare = z[0]; broke = z[1]; break } const e = new Short(k, 'glove', i); e.at = st; e.sec = sec; throw e }
        if (bare >= 0) { ci = bare; ctx = null; continue }"""),
("      if (!prog && u[0] === 'goal' && dt >= 0) break      // what the goal still lacks does not come from here","      if (broke && fr > 0) dt = Math.min(dt, Math.max(1, (broke - this.funds(st)) / fr + 1e-6))\n      if (!prog && u[0] === 'goal' && dt >= 0) break      // what the goal still lacks does not come from here"),
("  left(st, a, r, u, sec, pay = false) {",
 """  /* The gloves i of variant c are worn out, or not there yet, in a block that runs for sec seconds: 1 = a new pair was bought. [variant without them, GP to wait for, 0 = none]: the rest is not worth a pair, or the block earns the GP for it first.
     null: the pair has to be there before the block. Nothing here may hang on estimates: a plan always plays the same */
  newpair(st, a, c, i, u, sec, chg) {
    const z = this.glove.get(i), j = this.ungloved(a, c); if (!z || j < 0) return null; const r = this.rec(st, a, c, this.gearFor(st, a, c, u, chg)); if (!r) return null
    if (-this.item(r, i) * this.left(st, a, r, u, sec) < (this.earns(u) ? 0.5 : 0.2) * z[2]) return [j, 0]
    const q = this.glovePrice(st, i); if (this.sellTo(st, q)) { st.gp -= q; st.items[i] += z[2]; st.log.push(['glove', i]); return 1 }
    const y = this.rec(st, a, j, this.gearFor(st, a, j, u, chg)); return y && y.gp > 0 && (q - this.funds(st)) / y.gp < 0.5 * this.left(st, a, y, u, sec) ? [j, q] : null
  }
  left(st, a, r, u, sec, pay = false) {"""),
("    const o = [], M = this.lucky(p); let firm = false; p.genes.forEach((x, k) => {\n",
 "    const o = [], M = this.lucky(p); let firm = false; p.genes.forEach((x, k) => {\n      if (x.k === 'glove' && this.refills) { let j = k + 1; while (j < p.genes.length && p.genes[j].k !== 'do') j++; const y = p.genes[j]; if (y && y.a !== 'AGI' && !(y.e && this.earns(y.u)) && this.act(y.a).combos?.[y.c || 0]?.use.includes(x.i) && this.funds(p.snap[k][1]) >= this.glovePrice(p.snap[k][1], x.i)) return }      // (the block buys it when it needs it)\n"),
])
print('ok')

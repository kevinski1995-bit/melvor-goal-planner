#!/usr/bin/env python3
"""p83a (on js82a): Denkfehler 28 and 29.
28: herbs from the plots, "Alle Skills 90" from a running game: 1'419 h, 547 h of them stealing herbs from the Merchant, although the plots grow them meanwhile (without the limit of herbs 874 h). `sow` puts the brewing to the end, and every one of its tries was thrown away at the very last block:
  the plan inside refit was held to the first slots that only the plan on the screen had got (upfront, `fore`), and a restructured plan buys some of its slots later than the plan before (slotsBy, tardySlots: 'late'). Now only the slots that make room at the start (firm) hold for the tries, and the times of the others are taken from the new plan. A try that ended only because its time was up is not
  remembered as one that brings nothing. Brewing for a mastery that the goal does not ask for becomes brewing for its experience, and each tail is tried without the potions that the plan brews, too, in a long plan first, in a short one last (26 h of brewing early for a tier IV that is worn for 2.9 h): what pays comes back later (tonics, vista, ration).
  In grind sow comes first again as long as more than 4 % of the plan go into gathering herbs.
29: steps name a potion or tablets that are not there and never will be (they go on without them: e). `honest` names in each step only what is there: the player's list shows it."""
import sys
D=sys.argv[1]; n=0
def patch(name,l):
    global n; f=f'{D}/{name}'; s=open(f).read()
    for a,b,*c in l:
        c=c[0] if c else 1; assert s.count(a)==c,(name,s.count(a),a[:90]); s=s.replace(a,b); n+=1
    open(f,'w').write(s)
patch('core.js',[("this.vista_ = this.tonics_ =","this.vista_ = this.gleaned_ = this.tonics_ =")])
patch('search.js',[
 ("  sow(p, secs = 4) {\n","""  /* the share of a plan that goes into gathering herbs (stealing them, or fights for them) */
  gleans(p) { let t = 0; p.genes.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI' && (x.u[0] === 'have' && this.leaf[x.u[1]] || x.u[0] === 'sec' && x.u[3] === 'have' && this.leaf[x.u[4]])) t += p.snap[k + 1][0] - p.snap[k][0] }); return t / p.T }
  /* a step without its potion: [step, item of the potion or -1] */
  sober(x) {
    if (x.k !== 'do' || x.a === 'AGI' || !x.c) return [x, -1]; const a = this.act(x.a); if (!a) return [x, -1]; if (a.kind === 'combat') { const v = this.vars[x.c]; return v.pot >= 0 ? [{ ...x, c: this.vary(v, { pot: -1 }) }, this.T.cpots[v.pot].i] : [x, -1] }
    const c = a.combos && a.combos[x.c]; if (!c || !c.pot) return [x, -1]; const id = z => JSON.stringify([z.tabs, z.gl || 0, z.cons || [], z.bf || 0]), w = id(c), y = a.combos.findIndex(z => !z.pot && id(z) === w); return y < 0 ? [x, -1] : [{ ...x, c: y }, c.pot[0]]
  }
  sow(p, secs = 4) {
"""),
 ("    for (const keep of [false, true]) for (const [name, l, m, tight] of tails) {\n      const id = name + (keep ? ' keep' : ''), t = Date.now(); if (keep && (!M.size || best !== p)) continue;",
  """    const asked = new Set(this.goal.mxp.map(z => z[0])), plainly = x => x.k === 'do' && x.u[0] === 'mxp' && !asked.has(x.u[1]) && g.indexOf(x) >= 0 ? { ...x, u: ['xp', H, S[g.indexOf(x) + 1][1].xp[H]] } : x
    const made = new Set(), pots = new Set(); g.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI' && this.act(x.a).skill === H && this.herbOf(this.act(x.a)) >= 0 && x.u[0] === 'have') made.add(x) }); const dry = l => l.map(x => { const [y, i] = this.sober(x); if (i < 0 || S[0][1].items[i] > 5) return x; pots.add(i); return y }).filter(x => !(made.has(x) && pots.has(x.u[1]))), many = this.slotsBy, bony = dry(bare), bones = bony.length !== bare.length || bony.some((x, n) => x !== bare[n]), wet = tails.map(z => [z[0], z[1], z[2], !!z[3], false]), arid = tails.map(z => [z[0], z[1].map(plainly), z[2], !!z[3], true]).filter((z, n) => bones || z[1].some((x, i) => x !== tails[n][1][i])), forms = g.length > 300 ? [...arid, ...wet] : [...wet, ...arid]; let base = null      // base: what stands before the tail in the first try that came to its end, with all that was missing: the next tail only has to be made up for itself
    try { if (many) this.slotsBy = many.filter(z => z[2]); for (const keep of [false, true]) for (const [name, l, m, tight, bone] of forms) {
      const id = name + (keep ? ' keep' : '') + (bone ? ' dry' : ''), t = Date.now(); if (keep && (!M.size || best !== p || bone)) continue;"""),
 ("q = this.clone(p), bold = this.bold, due = this.due, body = keep ? rest : bare; q.genes = [...body, ...l];","q = this.clone(p), bold = this.bold, due = this.due, body = bone ? base || bony : keep ? rest : bare; q.genes = [...body, ...l.map(x => ({ ...x, tl: 1 }))];"),
 ("z = this.excess(z, 0.6); z = this.forgo(z, 1.2, () => {}).p; if (this.score(z)","{ const i = z.genes.findIndex(x => x.tl); if (bone && !base && i > 0 && g.length > 300) base = z.genes.slice(0, i); for (const x of z.genes) if (x.tl) delete x.tl } z = this.excess(z, 0.6); z = this.forgo(z, 1.2, () => {}).p; if (this.score(z)"),
 ("try { ok = this.repair(q, 1.4 * p.T, 0, 900) } finally { this.bold = bold; this.due = due }\n      if (!ok) continue\n","try { ok = this.repair(q, 1.4 * p.T, 0, 900) } finally { if (!ok && Date.now() > this.due) no.delete(id); this.bold = bold; this.due = due }\n      if (!ok) continue\n"),
 ("if (this.score(z) < this.score(best) - 1e-6) best = z\n    } return best\n  }\n  /* Summoning is best trained by the way","if (this.score(z) < this.score(best) - 1e-6) best = z\n    } } finally { this.slotsBy = many && best !== p ? many.map(z => { if (z[2]) return z; const k = best.snap.findIndex(y => y[1].bank >= z[1]); return [k < 0 ? best.T : best.snap[k][0], z[1]] }) : many } return best\n  }\n  /* Summoning is best trained by the way"),
 ("let m = J.afresh && !(this.fresher && this.fresher.out)","const herbs = J.sow && left > 6 && !(Math.abs(this.gleaned_ / best.T - 1) < 0.02) && this.gleans(best) > 0.04; let m = herbs ? 'sow' : J.afresh && !(this.fresher && this.fresher.out)"),
 ("      const d = Math.min(J[m][0], left), due = this.due; let p; this.due = Math.min(due || Infinity, t + 3000 * d + 2000); try { p = J[m][1](best, d) }","      if (herbs) { m = 'sow'; this.gleaned_ = best.T } const d = Math.min(J[m][0], left), due = this.due; let p; this.due = Math.min(due || Infinity, t + 3000 * d + 2000); try { p = J[m][1](best, d) }"),
 ("const due = this.due; let q = best; this.due = 0; try { q = this.sow(best, best.genes.length > 700 ? 40 : best.genes.length > 300 ? 20 : 10) } finally { this.due = due }","const due = this.due, held = this.slotsBy; let q = best; this.due = 0; this.slotsBy = by; try { q = this.sow(best, best.genes.length > 700 ? 40 : best.genes.length > 300 ? 20 : 10) } finally { this.due = due; if (q === best) this.slotsBy = held }"),      # (the plan that is shown has got its first slots by now (upfront), this one has not: it cannot be held to them)
 ("  /* purchases in plan p of what stands there already:","""  /* the same plan, but every step names only the potion and the tablets that are there when it begins: it would go on without them anyway (e), and the player's list should not show what nobody has made */
  honest(p) {
    if (!(p.snap.length > p.genes.length)) return p; const T = this.T, S = p.snap, none = new Set(), l = new Map(); p.genes.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI' || !x.c || !x.e) return; const a = this.act(x.a), st = S[k][1]; let c = x.c; if (!a) return
      if (a.kind === 'combat') { let v = this.vars[c]; if (v.pot >= 0 && !(st.items[T.cpots[v.pot].i] > 1e-9)) v = this.vars[c = this.vary(v, { pot: -1 })]; if (v.fam.length && v.fam.some(f => !(st.items[T.cfam[f].i] > 1e-9))) c = this.vary(v, { fam: [] }) } else if (a.combos && a.combos[c] && this.supplies(a, c).some(i => !(st.items[i] > 1e-9))) c = this.what(st, a, c, none, x.u)
      if (c !== x.c) l.set(k, c) }); if (!l.size) return p
    const slims = this.slims, given = this.given_; this.slims = false; this.given_ = true; let q = p; const go = L => { if (!L.length) return; const r = this.clone(q); r.genes = q.genes.map((x, k) => L.includes(k) ? { ...x, c: l.get(k) } : x); let ok = false; try { this.simulate(r, L[0], q.T + 60); ok = Math.abs(r.T - q.T) < 1 } catch (e) { if (!(e instanceof Short)) throw e } if (ok) q = r; else if (L.length > 1) { const h = L.length >> 1; go(L.slice(0, h)); go(L.slice(h)) } }
    try { go([...l.keys()]) } finally { this.slims = slims; this.given_ = given } return q
  }
  /* purchases in plan p of what stands there already:"""),
])
print(n,'changes')

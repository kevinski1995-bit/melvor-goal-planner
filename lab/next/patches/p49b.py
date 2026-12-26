# p49b: more than forty goals, on top of p49a: things that come only from behind a closed door (entry items of a dungeon). amass: the step that got them in the plan of that part goes there once more, also one that only got them on the side; a part for which none of these steps can be played yet comes again after all others. repair (this.guides): where no way is known, the steps of these plans are tried first, then the block that asks for it goes; at the end the whole plan of a part whose goal is missing
import sys
p=sys.argv[1]+'/search.js'; s=open(p,encoding='utf8').read()
i=s.index('\n  amass(')+1; j=s.index('\n  }\n',i)+5
s=s[:i]+"""  amass(lists, asks = null, secs = 0) {
    const t0 = Date.now(), G = this.guides = this.guiding(lists, asks), asked = new Map(), rare = (i, n, a) => !(this.unit(i) < 1e15) || n < 1.5 && /^(combat|dungeon|tasks):/.test(a), closed = x => x.k === 'loan' && x.t === 'item' && !this.shop.has(x.i) && rare(x.i, x.n, (G.makers.get(x.i) || {}).a)
    const nothing = (Q, k) => { const x = Q.genes[k], a = Q.snap[k], b = Q.snap[k + 1]; if (b[0] !== a[0]) return false; if (x.k === 'do' && x.u[0] === 'have' && rare(x.u[1], x.u[2], x.a) && !(asked.get(x.u[1]) >= x.u[2])) return false; return x.k === 'do' || (x.k === 'buy' ? !!a[1].own[x.g] : x.k === 'item' ? a[1].items[x.i] === b[1].items[x.i] : x.k === 'slots' && a[1].bank === b[1].bank) }
    const low = new Set(); for (const l of Object.values(this.T.tiers)) for (let n = 0; n < l.length - 1; n++) for (const z of this.T.acts[l[n]].out) low.add(z[0]); const first = i => asks && ((asks[i] || {}).items || []).some(z => low.has(z[0])) ? 0 : 1      // (potions of a lower tier: they cannot be made any more once the mastery is higher)
    const close = (Q, i) => { for (const [w, q] of (asks[i] || {}).items || []) { const n = Q.genes.length; if (Q.snap[n][1].items[w] >= q - 1e-6) continue; if (low.has(w)) { let k = n - 1; while (k >= 0 && !(Q.genes[k].k === 'do' && Q.snap[k + 1][1].items[w] > Q.snap[k][1].items[w])) k--; if (k >= 0) { const l = Q.genes.slice(); l.splice(k + 1, 0, { ...l[k], u: ['have', w, Math.ceil(Q.snap[k + 1][1].items[w] + q - Q.snap[n][1].items[w] - 1e-6)] }); const y = this.loan(l, 1500, Q, k + 1); if (y) Q = y.from; continue } }
      const l = lists[i].filter(x => x.k === 'do'); for (let j = l.length - 1; j >= 0 && j > l.length - 5; j--) { const y = this.loan([...Q.genes, { ...l[j], u: ['have', w, q] }], 1500, Q, n); if (y && y.from.snap[y.from.genes.length][1].items[w] >= q - 1e-6 && !y.from.genes.some((x, k) => k >= n && x.k === 'loan' && x.i === w)) { Q = y.from; break } } } return Q }      // what is missing of a goal at the end: the last step of its plan once more, for a potion of a lower tier where it was made
    const run = o => { let B = null, met = 0, bad = 0; asked.clear(); const more = new Float64Array(lists.length), late = []
      const part = (i, last) => { if (asks && this.meets(asks[i], B ? B.snap[B.genes.length][1] : this.start_)) { met++; return } const n = B ? B.genes.length : 0, was = B ? B.T : 0, p = this.loan([...B ? B.genes : [], ...lists[i].map(x => ({ ...x }))], 1500, B, n); if (!p) { bad++; return }      // (a part that does not play is left to the repair)
        let Q = p.from; if (asks) Q = close(Q, i)      // (what the goal asks for came on the side of the last step, which has less or nothing to do here: that step goes for it now)
        if (Q.genes.some((x, j) => j >= n && closed(x))) { if (!last) { late.push(i); return } bad++ }      // (something cannot be won yet: this part once more when the others are done)
        for (let k = Q.genes.length - 1; k >= n; k--) if (nothing(Q, k)) { Q.genes.splice(k, 1); Q.snap.splice(k + 1, 1); Q.logs.splice(k, 1); Q.n.splice(k, 1); Q.uses.splice(k, 1) }
        for (let k = n; k < Q.genes.length; k++) { const x = Q.genes[k]; if (x.k === 'do' && x.u[0] === 'have' && !(asked.get(x.u[1]) >= x.u[2])) asked.set(x.u[1], x.u[2]) } more[i] = Q.T - was; B = Q }
      for (const i of o) if (lists[i].length) part(i, false); const w = late.slice(); for (const i of w) part(i, true); if (B && asks) for (const i of o) if (lists[i].length && !this.meets(asks[i], B.snap[B.genes.length][1])) B = close(B, i); return B && { g: B.genes.filter(x => x.k !== 'loan'), T: B.T, met, bad, late: w.length, more } }
    let o = lists.map((_, i) => i).sort((a, b) => first(a) - first(b)), best = null, n = 0; const all = [], due = this.due; this.due = 0; try { for (; n < 5; n++) { const t = Date.now(), z = run(o), was = best; if (!z) break; all.push(z.T); if (!best || z.T < best.T) best = z; if (was && z.T > 0.998 * was.T || Date.now() + (Date.now() - t) > t0 + 1000 * secs) break; o = o.slice().sort((a, b) => first(a) - first(b) || z.more[b] - z.more[a]) } } finally { this.due = due }
    this.arranged = best && { makers: [], plays: all.length, secs: (Date.now() - t0) / 1000, first: null, T: best.T, met: best.met, bad: best.bad, late: best.late, more: best.more, all }; return best && best.g
  }
  /* is the goal a = {xp, items, mxp, own} reached in the state st? (not known for GP and pools) */
  meets(a, st) { return !!a && !(a.gp > 0) && !(a.fill && a.fill.length) && (a.xp || []).every(([s, q]) => st.xp[s] >= q - 1e-6) && (a.items || []).every(([i, q]) => st.items[i] >= q - 1e-6) && (a.mxp || []).every(([m, q]) => st.mxp[m] >= q - 1e-6) && (a.own || []).every(g => st.own[g]) }
  /* What finished plans know about things without a price (their source is closed at first): makers = thing -> the first step in any list that goes for it, brawls = fight -> the first step in any list that fights it, tried = block -> steps that were tried for it */
  guiding(lists, asks) {
    if (!this.byItem) this.src(this.start_, 'xp', this.STR); const makers = new Map(), brawls = new Map(); for (const l of lists) for (const x of l) if (x.k === 'do') { if (x.u[0] === 'have' && !makers.has(x.u[1])) makers.set(x.u[1], x); if (/^(combat|dungeon|tasks):/.test(x.a)) { const a = this.act(x.a); if (a && !brawls.has(a)) brawls.set(a, x) } }
    return { lists, asks, makers, brawls, tried: new WeakMap() }
  }
  /* steps that can bring the thing i: those of the list g from block n to k, the last first, then those of all lists that go for it, then fights that have it among their loot, the quickest first (at most eight) */
  guidance(i, g, n, k, st) {
    const G = this.guides, L = this.byItem.get(i) || [], out = [], add = x => { if (out.length < 8 && !out.some(y => y.a === x.a && y.c === x.c)) out.push(x) }, drops = x => /^(combat|dungeon|tasks):/.test(x.a) && L.includes(this.act(x.a)); for (let j = k - 1; j >= n; j--) { const x = g[j]; if (x.k === 'do' && (x.u[0] === 'have' && x.u[1] === i || drops(x))) add(x) }
    if (G.makers.has(i)) add(G.makers.get(i)); const l = []; for (const a of L) if (G.brawls.has(a)) { const x = G.brawls.get(a), r = this.fight(st, a, undefined, undefined, undefined, HERE, x.c || 0); l.push([typeof r === 'string' ? 0 : this.item(r, i), x]) } for (const z of l.sort((a, b) => b[0] - a[0])) add(z[1]); return out
  }
  /* loan: block k of the list g misses a thing without a price: the next of the steps above that was not tried for this block yet, null: none is left (or it has a price) */
  hinted(g, n, k, e, i = e.what) {
    const G = this.guides, on = g[k], amt = e.amt || 1; if (!on || this.shop.has(i) || this.unit(i) < 1e15 && !(amt < 1.5 && /^(combat|dungeon|tasks):/.test((G.makers.get(i) || {}).a))) return null; const seen = G.tried.get(on) || new Set(); G.tried.set(on, seen)
    for (const x of this.guidance(i, g, n, k, e.st)) if (!seen.has(x)) { seen.add(x); const z = { ...x, u: ['have', i, Math.ceil(e.st.items[i] + amt - 1e-6)], ...this.apart(on) ? { h: 1 } : {} }; G.tried.set(z, seen); return z } return null
  }
  /* repair: no way is known to what block e.k misses. The next step of those above; none left: that block goes. Behind the end of the plan: the whole list of a part whose goal is missing, each once. Returns the block to go on from, null: nothing helps */
  guided(pl, e) {
    const G = this.guides, n = pl.genes.length, on = e.k < n ? pl.genes[e.k] : pl, seen = G.tried.get(on) || new Set(); G.tried.set(on, seen); if (e.kind === 'late' || e.kind === 'bank') return null
    if (e.k < n) { if (e.kind === 'item' && !this.shop.has(e.what) && !(this.unit(e.what) < 1e15)) for (const x of this.guidance(e.what, pl.genes, 0, 0, pl.snap[e.k][1])) if (!seen.has(x)) { seen.add(x); const z = { ...x, u: ['have', e.what, Math.ceil(pl.snap[e.k][1].items[e.what] + (e.amt || 1) - 1e-6)], ...this.apart(on) ? { h: 1 } : {} }; G.tried.set(z, seen); pl.genes.splice(e.k, 0, z); return e.k } pl.genes.splice(e.k, 1); return e.k }
    const st = pl.snap[n] && pl.snap[n][1]; if (st && G.asks) for (let i = 0; i < G.lists.length; i++) if (!seen.has(i) && G.lists[i].length && !this.meets(G.asks[i], st)) { seen.add(i); pl.genes.push(...G.lists[i].map(x => ({ ...x }))); return n } return null
  }
"""+s[j:]
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s)
p=sys.argv[1]+'/planner.js'; s=open(p,encoding='utf8').read()
r("const x = B.genes[k], more = last &&", "const x = B.genes[k]; if (this.guides && e.kind === 'item' && x) { e.st = B.snap[k][1]; const z = this.hinted(B.genes, from, k, e); if (z) { B.genes.splice(k, 0, z); last = null; continue } } const more = last &&")
r("pl.genes.length > (this.swell || 6000)) {", "pl.genes.length > (this.swell || most_)) {")
r("const asked = new Map(), calls = new Map(), tight = this.tight, most = limit,", "const most_ = Math.max(6000, 1.5 * pl.genes.length + 1000), asked = new Map(), calls = new Map(), tight = this.tight, most = limit,")
r("try { k = this.fix(pl, e); if (k === null && !fresh && last !== s)", "if (this.guides && (e.kind === 'goal' ? m > 2 : this.same_ > 40 || m > 200)) { const z = this.guided(pl, e); if (z !== null) { this.cg_ = undefined; this.temp = T0; k = z; continue } } try { k = this.fix(pl, e); if (k === null && !fresh && last !== s)")
r("if (this.firm && e.kind === 'no' && this.beaten(pl, e.k)) { k = e.k; continue } pl.why = e; return end(false) }", "if (this.firm && e.kind === 'no' && this.beaten(pl, e.k)) { k = e.k; continue } if (this.guides && (k = this.guided(pl, e)) !== null) continue; pl.why = e; return end(false) }")
open(p,'w',encoding='utf8').write(s)
p=sys.argv[1]+'/core.js'; s=open(p,encoding='utf8').read()
r("this.fought = ", "this.fought = this.guides = ")
open(p,'w',encoding='utf8').write(s); print('ok')

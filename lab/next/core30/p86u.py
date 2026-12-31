#!/usr/bin/env python3
"""p86u.py <js folder>: rests of food are eaten up first (Denkfehler 75). Gene `up` = the kinds that a fight or a thief eats up before anything else, in this order; plates() gives every block that eats those that it can finish and that nothing needs later; nibble() uses the same list"""
import sys,re
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('core.js',[
("this.limited_ = this.meal = this.ward","this.limited_ = this.meal = this.morsels = this.plated_ = this.nibbled_ = this.ward"),
("if (this.meal >= 0 && st.items[this.meal] >= 0.5) f = this.meal; r.fi = f;","if (this.meal >= 0 && st.items[this.meal] >= 0.5) f = this.meal; if (this.morsels) for (const i of this.morsels) if (st.items[i] >= 0.5) { f = i; break } r.fi = f;"),
("if (this.meal >= 0 && st.items[this.meal] >= 0.5) food = this.meal","if (this.meal >= 0 && st.items[this.meal] >= 0.5) food = this.meal; if (this.morsels) for (const i of this.morsels) if (S[i] >= 0.5) { food = i; break }"),
])
sub('convert.js',[
("/* index 7 of a block: side dishes (keys) and what it leaves of the stock ([item, n]) */","/* index 7 of a block: side dishes (keys), what it leaves of the stock ([item, n]) and the rests of food that it eats up first ([item]) */"),
("const sides = (l, dish, rest) => { const sd = l.filter(x => !Array.isArray(x)).map(dish), b = l.filter(Array.isArray).map(rest); return { ...(sd.length && { sd }), ...(b.length && { b }) } }",
 "const sides = (l, dish, rest) => { const sd = l.filter(x => !Array.isArray(x)).map(dish), b = l.filter(x => Array.isArray(x) && x.length > 1).map(rest), up = l.filter(x => Array.isArray(x) && x.length < 2).map(x => rest(x)[0]).filter(i => i >= 0); return { ...(sd.length && { sd }), ...(b.length && { b }), ...(up.length && { up }) } }"),
("g.sd || g.b ? [...(g.sd || []).map(n => T.acts[n].key), ...(g.b || []).map(([i, n]) => [T.items[i], n])] : 0]; while","g.sd || g.b || g.up && g.up.length ? [...(g.sd || []).map(n => T.acts[n].key), ...(g.b || []).map(([i, n]) => [T.items[i], n]), ...(g.up || []).map(i => [T.items[i]])] : 0]; while"),
])
s=open(J+'/planner.js').read()
a=s.index("  nibble(pl) {\n"); b=s.index("  /* A plan that was only changed a little lacks a place in the bank somewhere:")
s=s[:a]+"""  nibble(pl) {
    const g = pl.genes, N = g.length, S = pl.snap, F = this.T.food, H = this.foodHeal; if (this.loot === Infinity || !(S.length > N)) return -1; this.room(pl); const raw = this.raw_, ate = new Map(), late = this.dished_(pl), meal = j => {      // hitpoints that the food of block j brings
      let h = ate.get(j); if (h === undefined) { h = 0; const z = g[j]; if (this.eater(z) && !(z.f >= 0)) { const a = S[j][1].items, b = S[j + 1][1].items; for (const [i] of F) if (a[i] > b[i] + 1e-9 && !(z.up && z.up.includes(i))) h += (a[i] - b[i]) * H[i] } ate.set(j, h) } return h }
    for (let k = 0; k < N; k++) {
      let lack = g[k].k === 'do' ? raw[k] - this.give - this.slots(S[k][1]) : 0; if (!(lack > 1e-6)) continue; const x = S[k][1].items, put = new Map(), l = F.filter(([i]) => x[i] >= 0.5 && !this.gItem[i] && this.enough[i] > 0).map(([i]) => [x[i] * H[i], i]).sort((a, b) => a[0] - b[0])
      for (const [, i] of l) { if (!(lack > 1e-6)) break; for (let j = k - 1; j >= 0 && !(late.get(i) > j); j--) { const h = S[j][1].items[i] * H[i]; if (!(S[j + 1][1].items[i] > 0)) break; if (g[j].up && g[j].up.includes(i)) break; if (!(h >= 0.5 * H[i]) || h > meal(j)) continue; ate.set(j, meal(j) - h); if (put.has(j)) put.get(j).push(i); else put.set(j, [i]); lack -= Math.min(1, x[i]); break } }
      if (lack > 1e-6) return -1; let from = N; for (const [j, i] of put) { g[j] = { ...g[j], up: [...g[j].up || [], ...i] }; if (j < from) from = j } return from
    } return -1
  }
  /* a block that eats, and the last block that needs a kind of food for something else than eating it */
  eater(x) { return x.k === 'do' && x.a !== 'AGI' && /combat|thieving/.test(this.act(x.a).kind) }
  dished_(p) { const m = new Map(), H = this.foodHeal; p.genes.forEach((x, k) => { if (!this.eater(x)) for (const i of p.uses[k] || []) if (H[i] > 0) m.set(i, k) }); return m }
"""+s[b:]
open(J+'/planner.js','w').write(s)
sub('planner.js',[
("{ const q = this.nibble(pl); if (q >= 0) return q } this.again_++;","if ((this.nibbled_ = (this.nibbled_ || 0) + 1) <= 8) { const q = this.nibble(pl); if (q >= 0) return q } this.again_++;"),
("this.asks_ = new Map(); this.cleared_ = 0;","this.asks_ = new Map(); this.cleared_ = this.nibbled_ = 0;"),
("this.meal = g.f; try { return this.play(st, t, g, k, limit, out) } finally { this.meal = -1 } }      // food that this fight eats\n","this.meal = g.f; try { return this.play(st, t, g, k, limit, out) } finally { this.meal = -1 } }      // food that this fight eats\n    if (g.up && this.morsels !== g.up) { this.morsels = g.up; try { return this.play(st, t, g, k, limit, out) } finally { this.morsels = null } }      // rests of food that it eats up before\n"),
])
sub('search.js',[
("  /* The purchases of slots of a long plan: one that takes in the next one,","""  /* A fight eats what there is most of, so small rests of many kinds of food lie in the bank for weeks, each in a place of its own ("Alle Skills 99": 31 kinds at a time, and the last 37 slots take 40 h of GP). Every block that eats
     gets the list of the kinds that it can finish and that nothing needs later, the smallest rest first. Then slots are left over (slimmer, banks) */
  plates(p, secs = 4, rounds = 2) {
    const end = Date.now() + 1000 * secs, seen = this.plated_ ||= new WeakMap(), F = this.T.food, H = this.foodHeal, stat = this.plated = { from: p.T, kinds: 0, blocks: 0 }; if (this.loot === Infinity || !(p.snap.length > p.genes.length)) return p; let best = p
    for (let n = 0; n < rounds && Date.now() < end && !seen.has(best.genes); n++) {
      const g = best.genes, S = best.snap, N = g.length, late = this.dished_(best), less = new Map(), q = this.clone(best); seen.set(g, 1); let first = -1
      q.genes = g.map((x, k) => {
        if (!this.eater(x)) return x; const a = S[k][1].items, b = S[k + 1][1].items, ate = []; let E = 0; for (const [i, h] of F) { const u = a[i] - b[i]; if (u > 1e-9) { E += u * h; ate.push([i, u * h]) } } if (!(E > 0)) return x
        const room = 0.98 * (E - (x.f >= 0 && a[x.f] >= 0.5 && b[x.f] < 0.5 ? a[x.f] * H[x.f] : 0)), l = []; for (const [i, h] of F) { const u = a[i] - (less.get(i) || 0); if (u >= 0.5 && !(late.get(i) > k) && i !== x.f && !this.gItem[i]) l.push([u * h, i, u]) } l.sort((u, v) => u[0] - v[0]); const up = []; let sum = 0
        for (const [h, i, u] of l) { if (sum + h > room) break; up.push(i); sum += h; less.set(i, (less.get(i) || 0) + u) } let rest = sum; for (const [i, h] of ate) { if (!(rest > 0)) break; const y = Math.min(rest, h); less.set(i, (less.get(i) || 0) - y / H[i]); rest -= y }      // (what it leaves of the others)
        const own = x.up || []; if (up.length === own.length && up.every((i, z) => i === own[z]) || !own.length && up.length === 1 && ate.length === 1 && ate[0][0] === up[0]) return x; if (first < 0) first = k; stat.kinds += up.length; stat.blocks++; const { up: _, ...y } = x; return up.length ? { ...y, up } : y
      })
      if (first < 0 || !this.repair(q, best.T + 3600, first, 200, true)) break; this.slimmer(q, 2); const z = q.genes.some(x => x.k === 'slots') && Date.now() < end ? this.banks(q, Math.min(3, (end - Date.now()) / 1000), new Map()) : q; if (!(this.score(z) < this.score(best) - 1)) break; best = z
    } stat.to = best.T; return best
  }
  /* The purchases of slots of a long plan: one that takes in the next one,"""),
])
print('p86u ok')

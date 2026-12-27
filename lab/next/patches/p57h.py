# p57h: finds of several pieces at once (T.heap, js/heaps.js): who needs one Emerald out of a chest with 1 to 50 waits for the whole find
import sys
D = sys.argv[1]
def sub(f, l):
    p = D + '/' + f; s = open(p, encoding='utf8').read()
    for a, b, *n in l:
        c = s.count(a); want = n[0] if n else 1
        if c != want: sys.exit(f'{f}: {c} times instead of {want}: {a[:90]}')
        s = s.replace(a, b)
    open(p, 'w', encoding='utf8').write(s)
sub('core.js', [
  ("  item(r, i) { for (let n = 0; n < r.n; n++) if (r.it[n] === i) return r.iq[n]; return 0 }\n",
   "  item(r, i) { for (let n = 0; n < r.n; n++) if (r.it[n] === i) return r.iq[n]; return 0 }\n"
   "  /* what action a brings several at a time (T.heap, js/heaps.js): [item, pieces of a find, how many come too many, ...], undefined: nothing. The variants of a monster (sh:, mist:, dark:) drop what it does itself */\n"
   "  heapOf(a) { const H = this.T.heap; if (H === undefined) return undefined; const k = a.mon || a.key; return H[k] || (a.mon !== undefined ? H[k.slice(k.lastIndexOf(':', k.lastIndexOf(':') - 1) + 1)] : undefined) }\n"
   "  /* Who needs q more of item i and gets it from action a: so many pieces come in on average until they are there. The rates know only the mean, and a chest with 1 to 50 Emeralds once in 800 kills is no Emerald every 31 kills: one of them takes a whole find,\n"
   "     and a larger amount what the last find brings too many (every find has at least one piece, so q of them are enough in any case) */\n"
   "  finds(a, i, q) { const l = q > 0 ? this.heapOf(a) : undefined; if (l !== undefined) for (let n = 0; n < l.length; n += 3) if (l[n] === i) return Math.max(l[n + 1], Math.min(l[n + 1] * q, q + l[n + 2])); return q }\n"
   "  /* the other way round: what a block has to ask for so that y pieces come in */\n"
   "  fewer(a, i, y) { const l = y > 0 ? this.heapOf(a) : undefined; if (l !== undefined) for (let n = 0; n < l.length; n += 3) if (l[n] === i) return y <= l[n + 1] ? Math.min(y, 1) : Math.max(y - l[n + 2], y / l[n + 1]); return y }\n"),
])
sub('planner.js', [
  # the block itself
  ("let a = this.act(g.a); const u = g.u, multi = g.a !== 'AGI' && this.T.tiers[g.a].length > 1, goal = this.goal, combat = a.kind === 'combat', course = a.kind === 'course'\n",
   "let a = this.act(g.a), u = g.u, far = null; const multi = g.a !== 'AGI' && this.T.tiers[g.a].length > 1, goal = this.goal, combat = a.kind === 'combat', course = a.kind === 'course'\n"
   "    if (!course && this.heapOf(a) !== undefined) {      // some things come several at a time here: there is enough of them when the whole find is there (far: of the goal)\n"
   "      const to = (i, n) => { const h = st.items[i], q = n - h; return q > 1e-3 ? Math.max(n, h + this.finds(a, i, q)) : n }; if (u[0] === 'have') { const n = to(u[1], u[2]); if (n > u[2]) u = ['have', u[1], n] } for (const [i, n] of goal.items) { const x = to(i, n); if (x > n) (far ||= new Map()).set(i, x) }\n"
   "    }\n"),
  ("else if (this.reached(st, u)) break; if (this.done(st)) break\n", "else if (this.reached(st, u)) break; if (this.done(st) && !(far !== null && [...far].some(z => st.items[z[0]] < z[1] - 1e-6))) break\n"),
  ("    this.did = n; return t\n  }\n  note(i) {", "    if (far !== null) for (const [i, x] of far) { const h = st.items[i], g = this.gItem[i]; if (h > g - 2e-3 && h < x - 1e-6) { st.items[i] = Math.max(0, g - 2e-3); if (st.free[i] > st.items[i]) this.mine(st, i, st.items[i]) } }      // less than a whole find on the side of something else: the goal is not reached by that\n    this.did = n; return t\n  }\n  note(i) {"),
  ("          const x = this.gItem[i]; if (x && h < x) {", "          const x = far !== null && far.get(i) || this.gItem[i]; if (x && h < x) {"),
  # the choice of the source
  ("choose(st, l, amt, not = null, own = false, of = l.of) { const c = []; if (this.sway", "choose(st, l, amt, not = null, own = false, of = l.of) { const c = [], long = of && of[0] === 'item' ? z => z[1] * this.finds(z[0], of[1], amt) : z => z[1] * amt; if (this.sway"),
  ("&& z[1] * amt + this.ulock(st, z[2]) < 1e15) { o.push([q, z]); sum += q }", "&& long(z) + this.ulock(st, z[2]) < 1e15) { o.push([q, z]); sum += q }"),
  ("const t = z[1] * amt + this.ulock(st, z[2]); if (t < 1e16) c.push([t + this.clutter(st, z, z[1] * amt) + (t < 7200", "const d = long(z), t = d + this.ulock(st, z[2]); if (t < 1e16) c.push([t + this.clutter(st, z, d) + (t < 7200"),
  ("let t = this.shop.has(i) ? this.recipe(st, i, n) : BIG, v = 0; for (const [p, x] of this.bundles(i)) t = Math.min(t, this.recipe(st, p, Math.ceil(n / x))); for (const z of this.src_.item.get(i) || []) t = Math.min(t, z[1] * n + this.ulock(st, z[2])); for (const a of this.byItem.get(i) || []) v = Math.max(v, this.quick(S, a, false, i)); return v > 0 ? Math.min(t, n / v + (",
   "let t = this.shop.has(i) ? this.recipe(st, i, n) : BIG, v = BIG; for (const [p, x] of this.bundles(i)) t = Math.min(t, this.recipe(st, p, Math.ceil(n / x))); for (const z of this.src_.item.get(i) || []) t = Math.min(t, z[1] * this.finds(z[0], i, n) + this.ulock(st, z[2])); for (const a of this.byItem.get(i) || []) { const q = this.quick(S, a, false, i); if (q > 0) v = Math.min(v, this.finds(a, i, n) / q) } return v < BIG ? Math.min(t, v + ("),
  ("for (const z of B ? this.unfought(B, st, i, this.src(st, 'item', i)) : this.src(st, 'item', i)) t = Math.min(t, z[1] * n + this.ulock(st, z[2])); return t }",
   "for (const z of B ? this.unfought(B, st, i, this.src(st, 'item', i)) : this.src(st, 'item', i)) t = Math.min(t, z[1] * this.finds(z[0], i, n) + this.ulock(st, z[2])); return t }"),
  # what is missing in a changed plan
  ("    let c = n * this.costof(B, i), t = n * this.bargain(st, i, g, B);", "    let c = this.costof(B, i), t = n * this.bargain(st, i, g, B); { const l = B.cost_.by.get(i), x = l && l.length ? B.genes[l[0]] : null; c *= x && x.k === 'do' && x.a !== 'AGI' ? this.finds(this.act(x.a), i, n) : n }"),
  ("const r = f ? this.fight(st, a, this.levels(st), this.worn(st), undefined, this.finite, c) : this.rec(st, a, c, this.gearFor(st, a, c, u)), v = r && typeof r !== 'string' ? per(a, r) : 0; if (v > 0) w.push([y / v, z, r]); else o.push(z) }",
   "const r = f ? this.fight(st, a, this.levels(st), this.worn(st), undefined, this.finite, c) : this.rec(st, a, c, this.gearFor(st, a, c, u)), v = r && typeof r !== 'string' ? per(a, r) : 0; if (v > 0) w.push([(l.of && l.of[0] === 'item' ? this.finds(a, l.of[1], y) : y) / v, z, r]); else o.push(z) }"),
  ("if (c + wait < best) best = c + wait; o.push([z[0], c / y, z[2], z[3]])", "if (c + wait < best) best = c + wait; o.push([z[0], c / (l.of && l.of[0] === 'item' ? this.finds(z[0], l.of[1], y) : y), z[2], z[3]])"),
  ("if (z[0].key !== x.a) c = Math.min(c, z[1] * more + this.ulock(st, z[2])); this.pulled_.add(x);", "if (z[0].key !== x.a) c = Math.min(c, z[1] * this.finds(z[0], i, more) + this.ulock(st, z[2])); this.pulled_.add(x);"),
  ("if (!(v > 0)) return Infinity; const t = w / v; const free = x.e && a.key === x.a", "if (!(v > 0)) return Infinity; const t = (kind === 'have' ? this.finds(a, to, w) : w) / v; const free = x.e && a.key === x.a"),
  (".map(z => [z[1] * w, z]).filter(z => z[0] < 0.3 * t && !this.takes(st, z[1], i));", ".map(z => [z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], w) : w), z]).filter(z => z[0] < 0.3 * t && !this.takes(st, z[1], i));"),
  ("if (a) c.push([a[1] * amt + this.ulock(st, a[2]), -1]);", "if (a) c.push([a[1] * this.finds(a[0], i, amt) + this.ulock(st, a[2]), -1]);"),
  ("if (a) c.push([a[1] * amt + this.ulock(st, a[2]), 1]);", "if (a) c.push([a[1] * this.finds(a[0], i, amt) + this.ulock(st, a[2]), 1]);"),
  ("else { const c = this.src(st, 'item', i), b = c.length ? this.choose(st, c, 1) : null; if (b) o.push(this.do(b, ['have', i, n]));", "else { const c = this.src(st, 'item', i), b = c.length ? this.choose(st, c, n) : null; if (b) o.push(this.do(b, ['have', i, n]));"),
])
sub('search.js', [
  # other actions for the same end
  ("    let v0 = 0; const one = (b, c) => {", "    const q0 = w[0] === 'have' && w === u ? u[2] - s.items[u[1]] : 0, many = q0 > 0 ? this.finds(a, u[1], q0) : 1, as = b => q0 > 0 ? this.finds(b, u[1], q0) / many : 1      // (what comes several at a time)\n    let v0 = 0; const one = (b, c) => {"),
  ("const t = v0 > 0 ? D * v0 / v : D; let f = 1 +", "const t = v0 > 0 ? D * v0 / v * as(b) : D; let f = 1 +"),
  ("const t = D * z0[0] / z[0], lost = D * z0[3] - t * z[3]", "const t = D * z0[0] / z[0] * as(q), lost = D * z0[3] - t * z[3]"),
  (".map(z => [z[1] * n + this.ulock(s, z[2]), z]).filter(z => z[0] < most", ".map(z => [z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], n) : n) + this.ulock(s, z[2]), z]).filter(z => z[0] < most"),
  ("if (b && b[1] * n < 1e15) best = { cost: b[1] * n + this.ulock(st, b[2]),", "if (b && b[1] * n < 1e15) best = { cost: b[1] * this.finds(b[0], i, n) + this.ulock(st, b[2]),"),
  ("const secs = Math.max(0.02 * n, n - W.low(k, i)) / f,", "const secs = this.finds(a, i, Math.max(0.02 * n, n - W.low(k, i))) / f,"),
  # blocks that run for a time
  ("v = t === 'xp' ? B.xp[w] : t === 'have' ? B.items[w] : t === 'marks'", "v = t === 'xp' ? B.xp[w] : t === 'have' ? A.items[w] + this.fewer(a, w, B.items[w] - A.items[w]) : t === 'marks'"),
  ("return { ...x, u: ['have', i, B.items[i] * (1 - 1e-9)] }\n", "return { ...x, u: ['have', i, (A.items[i] + this.fewer(a, i, B.items[i] - A.items[i])) * (1 - 1e-9)] }\n"),
])

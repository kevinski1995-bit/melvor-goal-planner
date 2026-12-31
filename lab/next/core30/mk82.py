s=open('/tmp/m17/p81a.py').read(); n=0
def r(a,b,c=1):
    global s,n; assert s.count(a)==c,(s.count(a),a[:100]); s=s.replace(a,b); n+=1
r('"""p81a (p80a with tiers one after the other','"""p82a (p81a with potions for steps that work for money made of what is gathered for money, and those of a piece of training out of the stock; p80a with tiers one after the other')
r("print('p81a',","print('p82a',")
# per step: whose potions they are
r("const own = new Map(); for (const c of l) {","const ap = this.apart(x), own = new Map(), sec = x.u[0] === 'sec'; for (const c of l) {")
r("|| y.reqs.some(q => !this.has(s, q) && !(q[0] === 0 && q[1] === HB))) continue; const r =","|| y.reqs.some(q => !this.has(s, q) && !(q[0] === 0 && q[1] === HB))) continue; const cash = ap && !this.trappings({ ...x, c }); if (cash && this.farm) continue; const r =")      # (herbs of the plots are not for money)
r("const f = w + n * (q.t - q.b); if (!(Math.max(w, f) > 0.003 * c0)) continue;","const f = cash ? w : w + n * (q.t - q.b); if (!(Math.max(w, f) > 0.003 * c0)) continue;")
r("v[t] = { c, w, f, n }","v[t] = { c, w, f, n, cash, s: sec ? Math.min(1, v0[1] / v1) : 1 }")
r("const f = Math.max(0, free(y.k) - used), z1 =","const f = v.cash ? 0 : Math.max(0, free(y.k) - used), z1 =")
r("if (!v || !Q[j] || !(stock[j] >= 0.95 * v.n)) return;","if (!v || v.cash || !Q[j] || !(stock[j] >= 0.95 * v.n)) return;")
r("old: !!pick.old, dear: !!pick.dear,","old: !!pick.old, cash: y.v[pick.j].cash, s: 1 - Math.min(1, pick.n / y.v[pick.j].n) * (1 - y.v[pick.j].s), dear: !!pick.dear,")
# the trial
r("put = (k, u) => { const o = add.get(k) || []; o.push({ k: 'do', a: z.key, c: 0, u, p: 1 }); add.set(k, o) }","put = (k, u, h) => { const o = add.get(k) || []; o.push({ k: 'do', a: z.key, c: 0, u, p: 1, ...(h ? { h: 1 } : {}) }); add.set(k, o) }")
r("for (const y of L) if (y.dear) due[y.t] += y.n","for (const y of L) if (y.dear && !y.cash) due[y.t] += y.n")
r("for (const y of L) { if (!y.old) { open(y.k, y.t);","for (const y of L) { if (y.cash) { open(y.k, y.t); put(y.k, ['have', z.l[y.t].i, Math.ceil(1.02 * y.n)], 1); continue } if (!y.old) { open(y.k, y.t);")
r("const v = { ...x, c: y.c }; if (y.part || y.old) v.e = 1;","const v = { ...x, c: y.c }; if (y.s < 0.999) v.u = [x.u[0], x.u[1], x.u[2] * y.s, ...x.u.slice(3)]; if (y.part || y.old) v.e = 1;")
# planner: tablets and potions of a piece of training are made as for the rest of it
i=s.index("print('p82a',"); s=s[:i]+r'''patch('planner.js',[
 ("  mendin(pl, z) {\n    if (z.kind === 'bank' || !this.apart(pl.genes[z.k])) return this.mend(pl, z)","""  /* does block g ask for what is made for money? Not where it is a piece of a training that lacks tablets or potions: they are made as for the rest of it (trappings) */
  forcash(g, z) { return this.apart(g) && !(z.kind === 'item' && (this.trappings(g) || NONE_).includes(z.what)) }
  mendin(pl, z) {
    if (z.kind === 'bank' || !this.forcash(pl.genes[z.k], z)) return this.mend(pl, z)"""),
 ("const T = this.T, k = z.k, g = pl.genes, own = this.apart(g[k]), st = own ? this.seen(pl.snap[k][1], g[k]) : pl.snap[k][1], G = this.goal,","const T = this.T, k = z.k, g = pl.genes, own = !!g[k] && this.forcash(g[k], z), st = own ? this.seen(pl.snap[k][1], g[k]) : pl.snap[k][1], G = this.goal,"),
])
'''+s[i:]
open('/tmp/m17/p82a.py','w').write(s); print(n)

# p29m.py <js dir>: a fight that comes new into a changed plan eats food that no later block counts on. It ate the sharks that the last Wolf tablets are made of, and at mastery 99 nobody makes sharks any more: 45 to 295 h
import sys
d = sys.argv[1] + '/'; f = d + 'planner.js'; s = open(f).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a)); s = s.replace(a, b)
rep("""  mends(pl, z) {
    if (z.kind === 'bank' || !this.apart(pl.genes[z.k])) return this.mend(pl, z)
    const old = new Set(pl.genes), k = this.mend(pl, z); pl.genes""", """  /* so much of item i is there from block k of plan B on and never needed again */
  floorof(B, k, i) { const m = B.lows_ ||= new Map(); let l = m.get(i); if (!l) { const N = B.genes.length; m.set(i, l = new Float64Array(N + 1)); let v = Infinity; for (let j = N; j >= 0; j--) l[j] = v = Math.min(v, B.snap[j][1].items[i]) } return l[k] }
  /* the fight x, new in a plan that is made out of plan B, at time t and state st: with the food that heals most of what no later block of B counts on */
  dine(B, t, st, x) {
    if (x.f >= 0 || x.a === 'AGI' || this.act(x.a).kind !== 'combat') return x; let a = 0, b = B.genes.length; while (a < b) { const m = a + b >> 1; if (B.snap[m][0] < t - 1) a = m + 1; else b = m } const e = B.snap[a][1].items; let f = -1, h = 0
    for (const [i, y] of this.T.food) { const q = st.items[i] - (e[i] - this.floorof(B, a, i)); if (q >= 20 && q * y > h) { h = q * y; f = i } } return f < 0 ? x : { ...x, f }
  }
  mends(pl, z) {
    if (this.told_(pl) && z.kind !== 'bank') {      // new fights eat what is left over
      const old = new Set(pl.genes), k = this.mendin(pl, z); if (k === null || k === undefined) return k; const on = new Set(pl.genes), id = x => x.a + '|' + x.c + '|' + x.u[0] + '|' + x.u[1]; let gone = null
      pl.genes.forEach((x, n) => { if (old.has(x) || x.k !== 'do' || x.f >= 0 || x.a === 'AGI' || this.act(x.a).kind !== 'combat') return; gone ||= new Set([...old].filter(y => y.k === 'do' && !on.has(y)).map(id)); if (gone.has(id(x)) || !pl.snap[k]) return; const [t, st] = pl.snap[Math.min(n, k)] || pl.snap[k]; pl.genes[n] = this.dine(pl.from, t, st, x) }); return k
    } return this.mendin(pl, z)
  }
  mendin(pl, z) {
    if (z.kind === 'bank' || !this.apart(pl.genes[z.k])) return this.mend(pl, z)
    const old = new Set(pl.genes), k = this.mend(pl, z); pl.genes""")
open(f, 'w').write(s)
f = d + 'search.js'; s = open(f).read()
if 'errands(w)' in s:
    rep("const q = this.clone(p); q.genes.splice(k, 0, ...this.errands(o.best[2]));", "const q = this.clone(p); q.genes.splice(k, 0, ...this.errands(o.best[2]).map(x => x.k === 'do' ? this.dine(p, p.snap[k][0], p.snap[k][1], x) : x));")
    open(f, 'w').write(s)

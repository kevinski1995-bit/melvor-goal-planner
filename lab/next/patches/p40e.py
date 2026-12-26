# p40e: clearing also folds the tiny training and money steps of the first two days into the step of the same kind before them
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
i=s.index("\n  clearing(p) {"); j=s.index("\n  /* The first hours of a long plan searched on their own", i); old=s[i:j]
assert old.count("\n") < 14, old.count("\n")
new='''
  clearing(p, most = 0.5 * this.mess(p)) {
    const all = q => q.T + (this.loot < Infinity ? this.regain(q) : 0), stat = this.dusted = { from: p.T, steps: 0, folds: 0 }, plain = (x, k) => {      // a step for money that eats or uses something up would ask for such small steps again: one that needs nothing instead, when it takes hardly longer
      if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'gp' || !(p.snap[k][0] < 172800) || this.simple([this.tier(p.snap[k][1], x.a)]) && !(x.c > 0)) return x; const [t, s] = p.snap[k], [t1, e] = p.snap[k + 1], v = this.funds(e) - this.funds(s); let b = null; if (!(v > 0) || t1 - t > 3600) return x
      for (const y of this.src(s, 'gp', 0)) if (this.simple(y) && !(y[3] > 0) && !(b && b[1] <= y[1]) && y[2].every(q => this.has(s, q))) b = y; return b && b[1] * v < t1 - t + most ? this.do(b, x.u, x) : x
    }
    const sweep = (count, cut, set, change) => {      // all of them out at once; the plan that comes of it, or the one before
      const from = Math.min(...cut, ...set.keys()), over = this.fresh_, temp = this.temp, due = this.due, l = p.genes.map((x, k) => k < from ? x : set.has(k) ? { ...x, u: [x.u[0], x.u[1], set.get(k), ...x.u.slice(3)] } : change(x, k)).filter((_, k) => !cut.has(k)); let z = null; this.fresh_ = true; this.temp = 16; if (due) this.due = Math.max(due, Date.now() + 60000)      // (one long repair, or nothing)
      try { z = this.loan(l, 1500, p, from); if (z && !this.repair(z, 1.003 * p.T + 2 * most * cut.size + 7200, from, 30 + 6 * cut.size)) z = null } finally { this.fresh_ = over; this.temp = temp; this.due = due } const n = z ? cut.size - count(z) : 0; return n > 0 && all(z) < all(p) + most * n ? z : p
    }
    const f = this.folded(p), few = q => this.folded(q).cut.size, small = q => this.specks(q).length; stat.folds = f.cut.size; if (f.cut.size) p = sweep(few, f.cut, f.set, x => x); const w = this.specks(p); stat.steps = w.length; if (w.length > 3) p = sweep(small, new Set(w), new Map(), plain); stat.left = [few(p), small(p)]; stat.to = p.T; return p
  }
  /* The tiny steps of the first hours that another one can do as well: training (under `small` seconds) goes to the step of the same skill within two hours before it, which goes a little further then, or to the one right behind it if that is open already; what a small step for money earns, to one as good within twelve hours before it. cut: the blocks that fall away; set: how far others go instead */
  folded(p, hours = 48, small = 120) {
    const S = p.snap, G = p.genes, cut = new Set(), set = new Map(), at = new Map(), cash = [], to = k => set.get(k) ?? G[k].u[2], mine = x => x.k === 'do' && x.a !== 'AGI' && !x.pin, own = x => mine(x) && x.u[0] === 'xp' && !x.h && this.act(x.a).kind !== 'combat'
    for (let k = 0; k < G.length && S[k + 1] && S[k][0] < 3600 * hours; k++) {
      const x = G[k], [t, s] = S[k], d = S[k + 1][0] - t; if (!mine(x) || !(d > 0)) continue
      if (this.earns(x.u) && x.u[0] !== 'goal') {
        const gp = x.u[0] === 'gp', won = this.funds(S[k + 1][1]) - this.funds(s); if (!(won > 0)) continue; if (d < (gp ? 2 : 0.5) * small) { let n = cash.length - 1; while (n >= 0 && cash[n][1] * d < 0.7 * won) n--; if (n >= 0 && t - S[cash[n][0] + 1][0] < 43200) { for (; n < cash.length; n++) set.set(cash[n][0], to(cash[n][0]) + won); cut.add(k); continue } }
        if (gp) cash.push([k, won / d]); continue
      }
      if (x.u[0] === 'sec') { if (d < 0.25 * small) cut.add(k); continue }
      if (!own(x)) continue; const j = at.get(x.u[1]), near = m => S[m][0] - t < 7200; if (!(d < small)) { at.set(x.u[1], k); continue } if (j !== undefined && t - S[j + 1][0] < 7200) { set.set(j, Math.max(to(j), x.u[2])); cut.add(k); continue }
      let m = k + 1; while (m < G.length && S[m + 1] && near(m) && !(own(G[m]) && G[m].u[1] === x.u[1])) m++; if (m < G.length && S[m + 1] && near(m) && this.tier(s, G[m].a).reqs.every(q => this.has(s, q))) cut.add(k); else at.set(x.u[1], k)
    } return { cut, set }
  }'''
s=s[:i]+new+s[j:]
open(p,'w').write(s); print('p40e ok')

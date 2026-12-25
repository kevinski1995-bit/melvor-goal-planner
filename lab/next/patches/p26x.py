# p26x.py <js dir with p26w>: gear whose level is just missed in a changed plan
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def one(a,b):
    global s
    assert s.count(a)==1, (s.count(a), a[:80]); s=s.replace(a,b)
one("if (this.close) { const e = this.dragged(pl, k); if (e) throw e }","if (this.close) { const e = this.dragged(pl, k) || this.undressed(pl, k); if (e) throw e }")
one("this.pulled_ = new Set(); this.asks_ = new Map();","this.pulled_ = new Set(); this.clad_ = new Set(); this.asks_ = new Map();")
one("  /* Block k lacks something dear. All the ways to the same result,","""  /* Block k is a fight in which plan B wore gear from a level on that is missed by little here: all the fights to come would be done in worse gear, and nothing would tell. That level comes first, where it takes less than the gear saves. null: all is well */
  undressed(pl, k) {
    const x = pl.genes[k], B = pl.from; if (x.k !== 'do' || x.a === 'AGI' || !B || !(B.snap.length > B.genes.length) || this.clad_.has(x)) return null; const a = this.act(x.a); if (a.kind !== 'combat') return null; const j = (B.at ||= new Map(B.genes.map((x, n) => [x, n]))).get(x); if (j === undefined) return null
    const N = B.genes.length, st = pl.snap[k][1], sb = B.snap[j][1], Q = this.eqm_ ||= new Map(this.T.eq.map(e => [e.i, e])), miss = new Map(), gear = new Set(); for (const i of B.uses[j] || []) { const e = Q.get(i); if (e && st.items[i] >= 1 - 1e-9) for (const [s, l] of e.reqs) { const y = this.X(l); if (st.xp[s] < y - 1e-6 && sb.xp[s] >= y - 1e-6) { miss.set(s, Math.max(miss.get(s) || 0, y)); gear.add(i) } } }
    if (!miss.size) return null; this.clad_.add(x); const lv = this.levels(st), l2 = this.cs.map((s, n) => Math.max(lv[n], miss.has(s) ? this.level(miss.get(s)) : 0)), free = i => st.items[i] > 1e-9, eq = this.worn(st), c = x.c || 0; l2.k = l2.join(); const f1 = this.fight(st, a, lv, eq, undefined, free, c), f2 = this.fight(st, a, l2, eq, undefined, free, c); if (typeof f2 === 'string') return null
    const w2 = this.worth(a, f2, x.u), part = !(w2 > 0) ? 0 : typeof f1 === 'string' ? 1 : 1 - this.worth(a, f1, x.u) / w2; let cost = 0, time = 0; if (!(part > 0)) return null
    for (const [s, y] of miss) { const q = this.src(st, 'xp', s).filter(z => z[2].every(r => this.has(st, r))).reduce((m, z) => Math.min(m, z[1]), BIG), g = this.goal.xp.find(z => z[0] === s); cost += (y - st.xp[s]) * q * (g && g[1] > y ? 0.3 : 1) }      // (it is needed anyway: only done earlier)
    for (let n = j; n < N; n++) { if ([...miss].every(([s, y]) => B.snap[n][1].xp[s] - sb.xp[s] > y - st.xp[s])) break; if ((B.uses[n] || []).some(i => gear.has(i))) time += B.snap[n + 1][0] - B.snap[n][0] }      // until the plan gets there by itself
    if (!(part * time > 1.2 * cost + 60)) return null; const [s, y] = [...miss].sort((p, q) => p[1] - q[1])[0]; if (miss.size > 1) this.clad_.delete(x); return new Short(k, 'xp', s, y)
  }
  /* Block k lacks something dear. All the ways to the same result,""")
open(D+'/planner.js','w').write(s)

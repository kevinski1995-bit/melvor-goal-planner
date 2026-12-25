# p26a.py <js dir with p25z>: going on without tablets or a potion also costs what falls on the side with them (coal, ore, ..), as far as the plan needs it later
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("{ const w = this.worth(a, this.rec(st, a, this.what(st, a, ci, new Set([out]), u), gear), u); if (w > 0) e.spare = l * Math.max(0, this.worth(a, r, u) / w - 1) } throw e }",
    "{ const r2 = this.rec(st, a, this.what(st, a, ci, new Set([out]), u), gear), w = this.worth(a, r2, u); if (w > 0) { const f = this.worth(a, r, u) / w; e.spare = l * Math.max(0, f - 1); e.side = this.forgone(r, r2, l, f) } } throw e }")
sub("if (typeof f !== 'string') { const w = this.worth(a, f, u); if (w > 0) e.spare = long * Math.max(0, this.worth(a, r, u) / w - 1) } } return e }",
    "if (typeof f !== 'string') { const w = this.worth(a, f, u); if (w > 0) { const y = this.worth(a, r, u) / w; e.spare = long * Math.max(0, y - 1); e.side = this.forgone(r, f, long, y) } } } return e }")
sub("!(1.2 * this.now(st, what, amt) + 60 < z.spare)) { g[k] = { ...g[k], e: 1 }; return k }", "!(1.2 * this.now(st, what, amt) + 60 < z.spare + this.sideloss(pl, z, st))) { g[k] = { ...g[k], e: 1 }; return k }")
a="  /* A plan that was changed somewhere lacks something at block z.k."; assert s.count(a)==1
s=s.replace(a,"""  /* [[item, pieces], ..]: what l seconds with r bring on the side and f times as many with r2 do not */
  forgone(r, r2, l, f) { const o = []; for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) { const q = l * (r.iq[n] - f * Math.max(0, this.item(r2, r.it[n]))); if (q > 1e-6) o.push([r.it[n], q]) } return o }
  /* seconds to make up for that (z.side), as far as the plan this one is made from uses it later on */
  sideloss(pl, z, st) {
    const B = pl.from; if (!B || !z.side || !z.side.length || !(B.snap.length > B.genes.length)) return 0; const N = B.genes.length; let m = B.last_; if (!m) { m = B.last_ = new Map(); for (let n = 0; n < N; n++) { for (const i of B.uses[n] || []) { const o = m.get(i); if (o) o[0] = n; else m.set(i, [n, 0, 0]) } } B.genes.forEach((x, n) => { if (x.k !== 'do' || x.u[0] !== 'have') return; const o = m.get(x.u[1]), y = B.snap[n + 1][1].items[x.u[1]] - B.snap[n][1].items[x.u[1]]; if (o && y > 0) { o[1] += B.snap[n + 1][0] - B.snap[n][0]; o[2] += y } }) }      // item -> [last block that uses it, seconds and pieces of the blocks that make it]
    const t0 = pl.snap[z.k][0], end = B.snap[N][1].items; let t = 0; for (const [i, n] of z.side) { const o = m.get(i), q = n - end[i]; if (o && q > 0 && B.snap[o[0]][0] > t0) t += Math.min(this.now(st, i, q), o[2] > 0 ? 1.3 * q * o[1] / o[2] : Infinity) } return t
  }
"""+a)
open(D+'/planner.js','w').write(s)

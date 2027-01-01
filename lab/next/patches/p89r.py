#!/usr/bin/env python3
"""p89r.py <js folder>: 136: what a source of items or money trains on the way counts, for every style of a fight"""
import sys
D=sys.argv[1]; p=D+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""if (y > 0) { l.push([a, c / y, rq, v]); n = 1 }""","""if (y > 0) { l.push(t === 'item' || t === 'gp' ? [a, c / y, rq, v, undefined, undefined, r, y] : [a, c / y, rq, v]); n = 1 }""")
r("""const val = [z[0], c / (l.of && l.of[0] === 'item' ? this.finds(z[0], l.of[1], y) : y), z[2], z[3]]; val.just = true;""","""const val = [z[0], c / (l.of && l.of[0] === 'item' ? this.finds(z[0], l.of[1], y) : y), z[2], z[3], undefined, undefined, r, per(z[0], r)]; val.just = true;""")
r("""  /* what the blocks from k on use up in the plan this one is made from, without those that make item i */""","""  /* Ways to get n of something (l: sources, their last two entries: the rates, and how much of it they bring a second) by what they cost less the training they save. A fight brings the same loot in every style, but only what a goal or a later block
     still asks for is worth something: in a plan for Defence 99 ten hours for Slayer Coins with Slash trained Strength, which nobody needed, and the better way to train looked dearer than the one it had */
  schooled(pl, k, st, l, n) {
    if (this.fresh_ || !(n > 0) || !l.some(z => z[7] > 0)) return l; const g = pl.genes, B = this.told_(pl) ? pl.from : null, M = new Map(), T = this.T, gp = l.of && l.of[0] === 'gp'; let at = -1; if (gp && !B) return l
    if (B) { const m = B.at ||= new Map(B.genes.map((x, j) => [x, j])); let j = k - 1; while (j >= 0 && !m.has(g[j])) j--; if (j >= 0) at = m.get(g[j]); this.goods(B) }
    const worth = (s, y) => { let o = M.get(s); if (!o) { let x = this.gXp[s], v = 0; for (let j = k; j < g.length; j++) { const u = g[j].u; if (g[j].k === 'do' && u[0] === 'xp' && u[1] === s && u[2] > x) x = u[2] } x -= st.xp[s]; if (x > 0 && !B) { v = BIG; for (const z of this.ready(st, this.src(st, 'xp', s))) if (z[1] < v) v = z[1]; if (!(v < 1e12)) v = 0 } M.set(s, o = [x, v]) } return !(o[0] > 0) ? 0 : B ? this.eased(B, at, s, Math.min(y, o[0])) : o[1] * Math.min(y, o[0]) }
    const o = l.map(z => {
      const a = z[0]; if (!(z[7] > 0) || gp && a.kind !== 'combat') return z; const N = l.of && l.of[0] === 'item' ? this.finds(a, l.of[1], n) : n, t = z[1] * N; let c = 0
      for (const s of a.kind === 'combat' ? new Set([a.skill, ...T.styles[a.style].gain.map(y => y[0]), this.HP, this.SLAY, this.PRAY]) : [a.skill]) { const x = this.xpr(a, z[6], s) / z[7] * N; if (x > 0) c += worth(s, x) }
      if (!(c > 0)) return z; const y = [a, Math.max(0.35 * t, t - 0.8 * c) / N, ...z.slice(2)]; if (z.just) y.just = true; return y
    }); if (l.of) o.of = l.of; return o
  }
  /* what the blocks from k on use up in the plan this one is made from, without those that make item i */""")
r("""p.genes.forEach((x, n) => { if (x.k !== 'do' || x.u[0] !== 'goal' && !(x.u[0] === 'xp' && x.u[1] === s)) return;""","""p.genes.forEach((x, n) => { if (x.k !== 'do' || !(x.u[0] === 'goal' && this.gXp[s] > 0) && !(x.u[0] === 'xp' && x.u[1] === s)) return;""")
# mends
r("""(a, r) => this.item(r, i), ['have', i, 1], own); if (!own && this.isdust(i))""","""(a, r) => this.item(r, i), ['have', i, 1], own); if (l.length > 1) l = this.schooled(pl, k, st, l, amt); if (!own && this.isdust(i))""")
r("""        if (pl.from && !this.fresh_) l = this.thanks(pl, k, st, l, amt - this.funds(st));""","""        if (pl.from && !this.fresh_) l = this.thanks(pl, k, st, this.schooled(pl, k, st, l, amt - this.funds(st)), amt - this.funds(st));""")
# a block whose own source has to change: the same
r(""": u[0] === 'have' ? this.src(s2, 'item', u[1]) : u[0] === 'gp' ?""",""": u[0] === 'have' ? this.schooled(pl, k, s2, this.src(s2, 'item', u[1]), Math.max(1, u[2] - s2.items[u[1]])) : u[0] === 'gp' ?""")
# the prices: a fight that trains what the goal asks for gives its loot for less
r("""    const mix = this.mixtures(rows)
""","""    const mix = this.mixtures(rows), asked = []; for (let s = 0; s < this.nS; s++) if (this.gXp[s] > st.xp[s] && T.cs.includes(s)) asked.push(s); const xb = new Float64Array(this.nS)      // xb: seconds per experience of what the goal asks for, as soon as they are known
""")
r("""          const w = sec * (1 + ul / 3600); if (w !== z.w) {
            z.w = w; const O = z.out, M = z.marks; for (let n = 0; n < O.length; n += 2) { const x = w / O[n + 1];""","""          const w = sec * (1 + ul / 3600); let got = 1; if (asked.length && z.a.kind === 'combat') { let v = 0; for (let n = 0; n < X.length; n += 2) v += xb[X[n]] * X[n + 1]; got = Math.max(0.35, 1 - 0.8 * v / sec) } if (w !== z.w || got !== z.got) {
            z.w = w; z.got = got; const O = z.out, M = z.marks; for (let n = 0; n < O.length; n += 2) { const x = w * got / O[n + 1];""")
r("""      if (!hot && rnd < 4) rnd = 4""","""      for (const s of asked) { let b = BIG; for (const [x, c] of tr[s]) if (x <= this.gXp[s] && c < b) b = c; b = b < 1e12 ? b * Math.min(1, lt(s, this.gXp[s]) / 14400) : 0; if (Math.abs(b - xb[s]) > 0.01 * xb[s]) { xb[s] = b; hot = true } }
      if (!hot && rnd < 4) rnd = 4""")
open(p,'w').write(s)

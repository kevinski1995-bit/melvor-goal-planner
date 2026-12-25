# p25e.py <js dir with p25d>: goods of training pay for what is missing right in the repair (tap), and money methods count the training they save (thanks)
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
GOODS=r"""  /* what every block of plan p makes that is left over at its end, in GP: [left over, all that it makes] by block. Only goods that are held back because they have a use somewhere in the game, the others are for sale anyway */
  goods(p) {
    const N = p.genes.length, S = p.snap, e = S[N], c = p.goods_; if (c && c.end === e && c.n === N) return c.l; const T = this.T, rest = new Float64Array(N), all = new Float64Array(N)
    for (let i = 0; i < this.nI; i++) {
      if (!(this.sell[i] > 0) || this.enough[i] !== Infinity || this.gItem[i] || /^(cleared|tasks|kills|pack|upgrade|currency)/.test(T.items[i])) continue; let low = e[1].items[i]
      for (let k = N; k > 0; k--) { const a = S[k - 1][1].items[i], b = S[k][1].items[i]; if (b > a) all[k - 1] += (b - a) * this.sell[i]; if (low > 0) { low = Math.min(low, b); if (a < low) { rest[k - 1] += (low - a) * this.sell[i]; low = a } } }
    } const l = [rest, all]; p.goods_ = { end: e, n: N, l }; return l
  }
  /* a block for experience: it may work for money for a time */
  toils(x) { return x.k === 'do' && x.a !== 'AGI' && !x.h && !x.pin && !this.earns(x.u) && /^(xp|mxp|sec|pool|fill)$/.test(x.u[0]) && this.act(x.a).kind !== 'combat' }
  /* block x of d seconds with the first share f of it working for money: what it makes then may be sold */
  forsale(x, d, f) { return [{ ...x, u: ['sec', 1, d * f] }, ...(x.u[0] !== 'sec' ? [{ ...x }] : f < 0.99 ? [this.bit(x, d * (1 - f))] : [])] }
  /* Money is missing (z): goods that blocks before it make anyway and nobody needs later pay for it, as far as they go (known from the plan this one is made from). Returns the first block that was changed, -1: there are none */
  tap(pl, z) {
    const B = pl.from, g = pl.genes; if (!B || !(B.snap.length > B.genes.length)) return -1; const [rest, all] = this.goods(B), at = B.at ||= new Map(B.genes.map((x, k) => [x, k])); let owe = z.amt * 1.01 + 1, low = -1
    for (let k = z.k - 1; k >= (this.floor || 0) && owe > 0; k--) { const j = at.get(g[k]); if (j === undefined || !(rest[j] > 0) || !this.toils(g[k])) continue; const d = B.snap[j + 1][0] - B.snap[j][0], f = Math.min(1, rest[j] / all[j], owe / all[j]); if (!(d * f > 5) || !(all[j] * f > 0.02 * owe)) continue; g.splice(k, 1, ...this.forsale(g[k], d, f)); owe -= all[j] * f; low = k } return low
  }
  /* ways to money (src) by what they cost less the training they save: experience that the plan this one is made from gets after block k */
  thanks(pl, k, st, l, gp) {
    const B = pl.from, g = pl.genes; if (!B || !(B.snap.length > B.genes.length)) return l; const at = B.at ||= new Map(B.genes.map((x, n) => [x, n])); while (k < g.length && !at.has(g[k])) k++; if (k >= g.length) return l; const o = this.saves(B, at.get(g[k]), st, gp), r = l.map(z => { const c = o(z), t = z[1] * gp; return c > 0 ? [z[0], Math.max(0.05 * t, t - c) / gp, z[2], z[3]] : z }); if (l.of) r.of = l.of; return r
  }
  /* seconds of later training in plan p that a way to so much money saves at block k */
  saves(p, k, st, gp) {
    const e = p.snap[p.genes.length][1], cost = this.costs(p, k); return z => { const a = z[0]; if (a.kind === 'combat') return 0; const c = z[3] || 0, r = this.rec(st, a, c, this.gearFor(st, a, c, ['gp', 0, 1])), w = r ? this.value(r) : 0; if (!(w > 0)) return 0; let v = 0; for (const [s, y] of [[a.skill, r.xp], ...r.xp2]) if (y > 0) v += Math.min(y * gp / w, Math.max(0, e.xp[s] - st.xp[s])) * (cost.xp.get(s) || 0); return v }
  }
"""
s=open(D+'/search.js').read()
a=s.index("    const T = this.T, g = p.genes, N = g.length, S = p.snap, e = S[N][1], L = [], len = k => S[k + 1][0] - S[k][0], rest = new Float64Array(N)"); b=s.index("    const M = []; g.forEach((x, k) => { if (x.k !== 'do' || !this.earns(x.u) || x.u[0] === 'goal'")
s=s[:a]+"    const T = this.T, g = p.genes, N = g.length, S = p.snap, e = S[N][1], L = [], len = k => S[k + 1][0] - S[k][0], [rest, all] = this.goods(p), sure = p.T * 2e-5 + 5\n"+s[b:]
open(D+'/search.js','w').write(s)
edit('search.js',[
("    const spare = x => x.k === 'do' && x.a !== 'AGI' && !x.h && !x.pin && !this.earns(x.u) && ['xp', 'mxp', 'sec', 'pool', 'fill'].includes(x.u[0]), open = k => rest[k] > 0 && spare(g[k]) && this.act(g[k].a).kind !== 'combat'\n","    const open = k => rest[k] > 0 && this.toils(g[k])\n",1),
("    const forSale = (h, k, most = Infinity) => { const x = h[k], f = Math.min(1, rest[k] / all[k], most / all[k]); h.splice(k, 1, { ...x, u: ['sec', 1, len(k) * f] }, ...(x.u[0] !== 'sec' ? [x] : f < 0.99 ? [this.bit(x, len(k) * (1 - f))] : [])) }\n","    const forSale = (h, k, most = Infinity) => h.splice(k, 1, ...this.forsale(h[k], len(k), Math.min(1, rest[k] / all[k], most / all[k])))\n",1),
("const r = this.rec(s, a, c, this.gearFor(s, a, c, ['gp', 0, 1])), w = r && this.value(r); if (!(w > 0)) continue; const n = v / w, net = t - credit([[a.skill, r.xp * n], ...r.xp2.map(([z, y]) => [z, y * n])]); if (net < was - sure) l.push([was - net, z, a.key]) }","const net = t - saved(z); if (net < was - sure) l.push([was - net, z, a.key]) }",1),
("l = [], seen = new Set()\n      for (const z of this.ready(s, this.src(s, 'gp')))","l = [], seen = new Set(), saved = this.saves(p, m, s, v)\n      for (const z of this.ready(s, this.src(s, 'gp')))",1),
])
edit('planner.js',[
("        if (pl.from && !this.scant) this.makeup(pl, e); k = this.fix(pl, e);","        if (pl.from && !this.scant) this.makeup(pl, e); if (e.kind === 'gp' && pl.from && (k = this.tap(pl, e)) >= 0) continue; k = this.fix(pl, e);",1),
("        const a = this.choose(st, l, amt - this.funds(st), null, true), y = this.wares.length","        if (pl.from && !this.fresh_) l = this.thanks(pl, k, st, l, amt - this.funds(st)); const a = this.choose(st, l, amt - this.funds(st), null, true), y = this.wares.length",1),
("  /* A plan that was changed somewhere lacks something at block z.k.",GOODS+"  /* A plan that was changed somewhere lacks something at block z.k.",1),
])

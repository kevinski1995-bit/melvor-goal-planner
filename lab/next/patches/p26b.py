# p26b.py <js dir with p26a>: prices of the plan itself (what a piece took where the plan makes it) wherever a changed plan decides between making something and doing without; the estimates of the start are up to 100 times too dear for what is made late
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("!(1.2 * this.now(st, what, amt) + 60 < z.spare + this.sideloss(pl, z, st))) {", "!(1.2 * this.fairly(pl, st, what, amt) + 60 < z.spare + this.sideloss(pl, z, st))) {")
sub("t += Math.min(this.now(st, i, q), o[2] > 0 ? 1.3 * q * o[1] / o[2] : Infinity) } return t", "t += this.fairly(pl, st, i, q) } return t")
sub("let m = B.last_; if (!m) { m = B.last_ = new Map(); for (let n = 0; n < N; n++) { for (const i of B.uses[n] || []) { const o = m.get(i); if (o) o[0] = n; else m.set(i, [n, 0, 0]) } } B.genes.forEach((x, n) => { if (x.k !== 'do' || x.u[0] !== 'have') return; const o = m.get(x.u[1]), y = B.snap[n + 1][1].items[x.u[1]] - B.snap[n][1].items[x.u[1]]; if (o && y > 0) { o[1] += B.snap[n + 1][0] - B.snap[n][0]; o[2] += y } }) }      // item -> [last block that uses it, seconds and pieces of the blocks that make it]",
    "let m = B.last_; if (!m) { m = B.last_ = new Map(); for (let n = 0; n < N; n++) for (const i of B.uses[n] || []) m.set(i, n) }      // item -> last block that uses it")
sub("if (o && q > 0 && B.snap[o[0]][0] > t0)", "if (o !== undefined && q > 0 && B.snap[o][0] > t0)")
sub("const e = this.now(st, i, amt); if (e > 7200 && e > 8 * (u[2]", "const e = this.fairly(pl, st, i, amt); if (e > 7200 && e > 8 * (u[2]")
sub("e = f ? this.now(st, i, amt) : 0; if (f && e > 1800 + 2 * f[0]", "e = f ? this.fairly(pl, st, i, amt) : 0; if (f && e > 1800 + 2 * f[0]")
sub("t = l.length ? this.now(st, i, amt) : 0", "t = l.length ? this.fairly(pl, st, i, amt) : 0")
a="  /* [[item, pieces], ..]: what l seconds with r bring on the side"; assert s.count(a)==1
s=s.replace(a,"""  /* seconds for n pieces of item i now; a changed plan also knows what they took in the plan it was made from */
  fairly(pl, st, i, n) { const t = this.now(st, i, n), B = this.close && pl.from; return B && B.snap.length > B.genes.length ? Math.min(t, n * this.costof(B, i)) : t }
  /* What a piece of item i took in plan B, in seconds: the blocks made for it with what they used up (at the same kind of price) and spent. Infinity where it only ever came on the side */
  costof(B, i, deep = 0) {
    const N = B.genes.length, S = B.snap; let c = B.cost_; if (!c || c.end !== S[N]) {
      c = B.cost_ = { end: S[N], by: new Map(), of: new Map(), gp: new Float64Array(N) }; let r = 0, first = 0
      for (let n = 0; n < N; n++) { const x = B.genes[n], d = S[n + 1][0] - S[n][0], a = S[n][1], b = S[n + 1][1]; if (x.k === 'do' && d > 0.01) { const u = x.u, j = u[0] === 'have' ? u[1] : u[0] === 'sec' && u[3] === 'have' ? u[4] : -1; if (j >= 0 && b.items[j] > a.items[j] + 1e-9) { const l = c.by.get(j); if (l) l.push(n); else c.by.set(j, [n]) } if (d > 60 && this.earns(u)) { const v = this.funds(b) - this.funds(a); if (v > 0) { r = d / v; first ||= r } } } c.gp[n] = r }
      for (let n = 0; n < N && !c.gp[n]; n++) c.gp[n] = first || this.cg      // seconds that a GP takes at that time
    }
    const v = c.of.get(i); if (v !== undefined) return v; const l = c.by.get(i); if (!l || deep > 8) return Infinity; c.of.set(i, Infinity); let t = 0, y = 0
    for (const n of l) { const a = S[n][1], b = S[n + 1][1]; t += S[n + 1][0] - S[n][0]; y += b.items[i] - a.items[i]; if (a.gp > b.gp) t += (a.gp - b.gp) * c.gp[n]; for (const j of B.uses[n] || []) { const q = a.items[j] - b.items[j]; if (j !== i && q > 1e-9) { const p = this.costof(B, j, deep + 1); if (p < Infinity) t += p * q } } }
    c.of.set(i, t / y); return t / y
  }
"""+a)
open(D+'/planner.js','w').write(s)

"""p83s (on js83v): goals with Herblore and plots: the move that lets the plots grow and brews at the end (sow) comes right after the first draft. Until then a draft steals its herbs for hundreds of hours, and strive came to that move only after 25 to 60 s
(Herblore 95 with three other skills to 99: 756 -> 432 h in 3 s, 27 s after the start)"""
import sys
D=sys.argv[1].rstrip('/')+'/'; p=D+'search.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""  gleans(p) { let t = 0;""","""  /* sow for a draft, right after it was made to fit: again as long as a twentieth of its time goes into stealing herbs and each turn saves some of it (what has grown by then depends on how long the plan is). Only for drafts at least as short as those that had it before */
  till(p, secs = 4, turns = 3, tell = null) {
    const H = this.brewer; if (this.farm === null || !(H >= 0) || !(this.gXp[H] > this.start_.xp[H]) || !(p.snap.length > p.genes.length) || p.T > 1.001 * (this.tilled_ ?? Infinity)) return p; this.tilled_ = p.T
    for (let n = 0; n < turns && this.stolen(p) > 0.05; n++) { const q = this.sow(p, secs), s = this.score(q), more = s < 0.97 * this.score(p); if (s < this.score(p) - 1e-6) { p = q; if (tell) tell(p) } if (!more) break } return p
  }
  /* the share of a plan that a thief of herbs is at work */
  stolen(p) {
    const m = new Map(), E = p.snap[p.genes.length][1], has = key => { let o = m.get(key); if (o === undefined) { o = false; const a = this.act(key); if (a.kind === 'thieving') { const r = this.at(this.ctx(E, a, 0, []), E); for (let n = 0; n < r.n; n++) if (r.iq[n] > 0 && this.leaf[r.it[n]]) o = true } m.set(key, o) } return o }
    let t = 0; p.genes.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI' && !(x.u[0] === 'xp' && this.gXp[x.u[1]] > 0) && has(x.a)) t += p.snap[k + 1][0] - p.snap[k][0] }); return t / p.T
  }
  gleans(p) { let t = 0;""")
# launch: after what is superfluous has gone from a draft
rep("if (z) p = this.forgo(p, each, () => {}).p; p = this.brush(p, each); tell(p);","if (z) p = this.forgo(p, each, () => {}).p; { const w = Date.now(); p = this.till(p, 4, 3, tell); t0 += Date.now() - w } p = this.brush(p, each); tell(p);")
rep("this.slotsBy = null; let t0 = Date.now(), top = Infinity; const el = () => (Date.now() - t0) / 1000, l = [], fit = [],","this.slotsBy = null; this.tilled_ = Infinity; let t0 = Date.now(), top = Infinity; const el = () => (Date.now() - t0) / 1000, l = [], fit = [],")
# derby
rep("z.p = this.forgo(z.p, 0.2 * d, () => {}).p } z.p = this.strive(","z.p = this.till(this.forgo(z.p, 0.2 * d, () => {}).p, 4, 3, tell) } z.p = this.strive(")
rep("const was = this.lines, mix = this.mix, l = [], begun = Date.now(); let top = Infinity, sum = 0,","const was = this.lines, mix = this.mix, l = [], begun = Date.now(); this.tilled_ = Infinity; let top = Infinity, sum = 0,")
open(p,'w').write(s); print('ok search')

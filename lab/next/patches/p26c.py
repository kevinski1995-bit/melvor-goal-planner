# p26c.py <js dir with p26b>: going on without tablets also costs the experience they would have brought (tablets used up train Summoning); a block that tops something up with a poor source does not fill in for a good one that is gone (dragged)
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("e.side = this.forgone(r, r2, l, f) }", "e.side = this.forgone(a, r, r2, l, f) }")
sub("e.side = this.forgone(r, f, long, y) }", "e.side = this.forgone(a, r, f, long, y) }")
sub("  /* [[item, pieces], ..]: what l seconds with r bring on the side and f times as many with r2 do not */\n  forgone(r, r2, l, f) { const o = [];", "  /* [[item, pieces], ..]: what l seconds of a with r bring on the side and f times as many with r2 do not; -1 - skill: experience */\n  forgone(a, r, r2, l, f) { const o = []; for (const s of new Set([a.skill, ...r.xp2.map(z => z[0])])) { const q = l * (this.xpr(a, r, s) - f * this.xpr(a, r2, s)); if (q > 1) o.push([-1 - s, q]) }")
sub("let t = 0; for (const [i, n] of z.side) { const o = m.get(i),", "let t = 0; for (const [i, n] of z.side) { if (i < 0) { let k = B.at_; if (!k || k[0] !== t0) { let j = 0; while (j < N && B.snap[j][0] < t0) j++; k = B.at_ = [t0, j - 1] } this.goods(B); t += this.eased(B, k[1], -1 - i, n); continue } const o = m.get(i),")
sub("      const st = this.copy(s0); st.cm = s0.cm; st.ok = s0.ok; this.did = 0; this.pre_ = s0;", "      if (this.close) { const e = this.dragged(pl, k); if (e) throw e } const st = this.copy(s0); st.cm = s0.cm; st.ok = s0.ok; this.did = 0; this.pre_ = s0;")
sub("const cleared = this.cleared_, redone = this.redone; this.cleared_ = 0;", "const cleared = this.cleared_, redone = this.redone, pulled = this.pulled_; this.pulled_ = new Set(); this.cleared_ = 0;")
sub("this.cleared_ = cleared; this.redone = redone;", "this.cleared_ = cleared; this.redone = redone; this.pulled_ = pulled;")
a="  /* seconds for n pieces of item i now; a changed plan"; assert s.count(a)==1
s=s.replace(a,"""  /* A block that fills up to an amount of its own from a poor source (the last few pieces, because they fell off there anyway) lacks far more than in the plan this one is made from: a good source has to bring that first. null: all is well */
  dragged(pl, k) {
    const x = pl.genes[k], B = pl.from; if (x.k !== 'do' || x.u[0] !== 'have' || this.pulled_.has(x) || !B || !(B.snap.length > B.genes.length)) return null; const at = B.at ||= new Map(B.genes.map((x, n) => [x, n])), j = at.get(x); if (j === undefined) return null
    const i = x.u[1], st = pl.snap[k][1], [t0, a] = B.snap[j], [t1, b] = B.snap[j + 1], more = a.items[i] - st.items[i], y = b.items[i] - a.items[i]; if (!(more > 0 && y > 1e-9 && t1 > t0)) return null; const t = more * (t1 - t0) / y; if (!(t > 1800)) return null
    let c = Infinity; for (const z of this.ready(st, this.src(st, 'item', i))) if (z[0].key !== x.a) c = Math.min(c, z[1] * more + this.ulock(st, z[2])); this.pulled_.add(x); return c < 0.3 * t ? new Short(k, 'item', i, more) : null
  }
"""+a)
open(D+'/planner.js','w').write(s)

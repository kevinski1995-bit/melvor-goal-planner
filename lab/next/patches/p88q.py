# 112: another recipe out of what lies around (scraps) is not free when its other materials are bought: the GP that no later block can spare are earned first. And nothing goes round in a circle any more: scraps at most seven times for the same lack, a part that costs too much money is left out at most four times
import sys
d=sys.argv[1]; f=d+'/planner.js'; s=open(f).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("pl.harvests_ = pl.spaces_ = undefined; return pl }","pl.harvests_ = pl.spaces_ = pl.purses_ = undefined; return pl }")
sub("  /* Block k trains a mastery (or a skill) and lacks amt of a dear material:","""  /* GP that lie here and that no later block of the plan of origin asks for: what that plan has at its poorest moment from here on, and what more than there lies here now */
  unclaimed(pl, k, st) {
    const B = pl.from, N = B.genes.length; if (!(B.snap.length > N)) return 0; let F = B.purses_; if (!F) { F = B.purses_ = new Float64Array(N + 1); for (let n = N, m = Infinity; n >= 0; n--) F[n] = m = Math.min(m, this.funds(B.snap[n][1])) }
    const at = B.at ||= new Map(B.genes.map((z, n) => [z, n])); let j = N; for (let n = k; n < pl.genes.length; n++) { const a = at.get(pl.genes[n]); if (a !== undefined) { j = a; break } } return Math.max(0, F[j] + this.funds(st) - this.funds(B.snap[j][1]))
  }
  /* Block k trains a mastery (or a skill) and lacks amt of a dear material:""")
sub("let best = null; for (const [a, rq] of kind === 'mxp' ? this.T.acts.filter(a => a.m === to","let best = null, free = -1; for (const [a, rq] of kind === 'mxp' ? this.T.acts.filter(a => a.m === to")
sub("if (t > 1.5 * t0) continue; let f = 1, any = false\n","if (t > 1.5 * t0) continue; let f = 1, any = false, gp = 0\n")
sub("for (const n of r.neg) { const i = r.it[n], q = -r.iq[n] * t; if (this.mat[i] || (uses.get(i) || 0) >= 0.9 * q) continue; any = true;","for (const n of r.neg) { const i = r.it[n], q = -r.iq[n] * t; if (this.mat[i]) { gp += this.mat[i] * Math.max(0, q - (uses.get(i) || 0)); continue } if ((uses.get(i) || 0) >= 0.9 * q) continue; any = true;")
sub("if (!any || !(f * t > 60) || !(f > 0.02)) continue; const gone = lost(f); if","if (!any || !(f * t > 60) || !(f > 0.02)) continue; if (gp > 0 && free < 0) free = this.unclaimed(pl, k, st); const gone = lost(f) + (gp > 0 ? Math.max(0, f * gp - free) * (this.cg_ ?? this.cg) : 0); if")
sub("const e = this.scraps(pl, k, st, what, amt); if (e) return ins([e]);","const e = this.same_ > 6 ? null : this.scraps(pl, k, st, what, amt); if (e) return ins([e]);")
sub("if (x.k === 'do' && x.u[0] === 'sec' && amt * cg > 2 * x.u[2]) { g.splice(k, 1); return k }","if (x.k === 'do' && x.u[0] === 'sec' && amt * cg > 2 * x.u[2]) { const D = pl.spurned_ ||= new Map(), id = x.a + '|' + (x.c || 0) + '|' + (g[k + 1]?.a || ''), n = D.get(id) || 0; if (n < 4) { D.set(id, n + 1); g.splice(k, 1); return k } }")
open(f,'w').write(s)

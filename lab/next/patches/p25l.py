# p25l.py <js dir with p25k>: raises of an earlier source that never reach the block that asks are taken back; tap leaves small sums to the money block that is there
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('planner.js',[
("  fix(pl, z) {\n    if (!this.apart(pl.genes[z.k])) return this.mend(pl, z)\n",
 "  fix(pl, z) {\n    if (z.kind === 'item' && this.lifts_) {      // more of it was made before, but blocks in between use it up: that is taken back, and it is made right where it is needed\n      const L = this.lifts_.get(pl.genes[z.k]), y = L && L.get(z.what); this.leak_ = !!(y && y.leak); if (y && !y.leak && z.raw > 0.5 * y.raw) { y.leak = this.leak_ = true; const q = pl.genes.indexOf(y.now); if (q >= 0) { pl.genes[q] = y.was; const r = this.mends(pl, z); return r === null ? null : Math.min(r, q) } }\n    } return this.mends(pl, z)\n  }\n  mends(pl, z) {\n    if (!this.apart(pl.genes[z.k])) return this.mend(pl, z)\n",1),
("if (this.same_ > 6 ? p === k - 1 : p >= k - 2 ||","if (this.same_ > 6 || this.leak_ ? p === k - 1 : p >= k - 2 ||",1),
("if (this.poor(pl, p, st, i, more)) break; g[p] = { ...g[p], u: ['have', i, y] };","if (this.poor(pl, p, st, i, more)) break; { const was = g[p]; g[p] = { ...g[p], u: ['have', i, y] }; if (this.lifts_ && g[k] && p < k - 1) { let L = this.lifts_.get(g[k]); if (!L) this.lifts_.set(g[k], L = new Map()); const o = L.get(i); if (!o) L.set(i, { raw: z.raw ?? amt, was, now: g[p] }); else if (!o.leak) { o.raw = z.raw ?? amt; o.now = g[p]; o.was = was } } }",1),
("        if (pl.from && !this.scant) this.makeup(pl, e);","        e.raw = e.amt; if (pl.from && !this.scant) this.makeup(pl, e);",1),
("this.close = !!pl.from && !fresh;","this.close = !!pl.from && !fresh; const lifts = this.lifts_; this.lifts_ = this.close ? new Map() : null;",1),
("this.berth = berth; this.close = close;","this.berth = berth; this.close = close; this.lifts_ = lifts;",1),
("let owe = z.amt * 1.01 + 1, low = -1\n","let owe = z.amt * 1.01 + 1, low = -1; { const p = g[z.k - 1]; if (p && p.k === 'do' && p.u[0] === 'gp') { const [t0, a] = pl.snap[z.k - 1], [t1, b] = pl.snap[z.k], made = this.funds(b) - this.funds(a); if (made > 0 && owe * (t1 - t0) <= 1800 * made) return -1 } }      // (the block for money that stands there goes on for a while)\n",1),
("if (!(d * f > 5) || !(all[j] * f > 0.02 * owe)) continue;","if (!(d * f > 120) || !(all[j] * f > 0.02 * owe)) continue;",1),
])

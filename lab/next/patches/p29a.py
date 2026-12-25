import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
a="if (!b) { if (u[0] === 'have' && this.reroute(pl, k, s2, u[1], z.sec)) return k; if (!(this.fresh_ || this.lease)) return null; g.splice(k, 1); return k }"
b="if (!b) { if (u[0] === 'have' && this.reroute(pl, k, s2, u[1], z.sec)) return k; const e = cur && u[0] === 'have' ? this.bygone(pl, k, x, u[2] - s2.items[u[1]]) : -1; if (e >= 0) return e; if (!(this.fresh_ || this.lease)) return null; g.splice(k, 1); return k }"
assert s.count(a)==1; s=s.replace(a,b)
a="  makers(i) { if (!this.makers_)"
b="""  /* Block k wants n pieces of a thing that its recipe does not give any more (with full mastery a kitchen only cooks perfect food, a potion comes out a tier higher): they are made where the recipe still gave them, so far back that the mastery does not get there with them.
     When the block that needs them asks for more after that (what is made there is missing at the other blocks for the same mastery, there is only so much of it), and it only runs for its own mastery, the pool pays the rest of it. Returns the block where the plan was changed, or -1 */
  bygone(pl, k, x, n) {
    const g = pl.genes, i = x.u[1], S = pl.snap, a0 = this.act(x.a), y = g[k + 1], G = pl.gonem_ ||= new Map(), t = (G.get(y) || 0) + 1; if (a0.m < 0 || !(n > 0)) return -1; G.set(y, t)
    if (t > 1 && y && y.k === 'do' && y.u[0] === 'mxp') { const a = this.act(y.a), s = a.skill, L = this.level(y.u[2]); if (a.m === y.u[1] && (a.inp || NONE_).some(q => q[0] === i) && this.X(L) - this.X(L - 1) <= (Math.max(1, this.brim[s]) - 0.95) * this.cap[s]) { const f = (this.fill_ && this.fill_[s] || NONE_).find(z => !this.trains(z[1], a.m) && !(z[1].inp || NONE_).some(q => q[0] === i) && z[2].every(q => this.has(S[k][1], q))); if (f) { g.splice(k, 2, { k: 'ord', m: a.m }, this.do(f[1], y.u)); return k } } } if (t > 4) return -1
    const gives = st => { const a = this.tier(st, x.a); if (!a.reqs.every(q => this.has(st, q)) || a.perfect >= 0 && i !== a.perfect && this.level(st.mxp[a.m]) >= 99) return 0; const r = this.at(this.ctx(st, a, 0, NOGEAR), st), q = r ? this.item(r, i) : 0; return q > 0 ? n / q * r.mxp : 0 }
    let h = k - 1, j = -1; const lo = Math.max(0, pl.g0 || 0), L = this.level(S[k][1].mxp[a0.m]); for (; h >= lo; h--) if (S[h] && S[h][1].mxp[a0.m] < S[k][1].mxp[a0.m] - 1 && this.brew(S[h][1], i) < 0) break; for (let c = 0; h >= lo && c < 400; h--, c++) { if (!S[h]) continue; const v = gives(S[h][1]); if (v > 0 && this.level(S[h][1].mxp[a0.m] + v) < L) { j = h; break } } if (j < 0) return -1
    g.splice(k, 1); g.splice(j, 0, { ...x, c: 0, u: ['have', i, S[j][1].items[i] + 1.01 * n + 5], p: 1 }); return j
  }
  makers(i) { if (!this.makers_)"""
assert s.count(a)==1; s=s.replace(a,b)
open(f,'w').write(s)

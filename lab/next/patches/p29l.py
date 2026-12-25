# p29l.py <js dir>: mastery that a changed plan lacks is trained in the way that is quickest at this place, with what the materials really take there (justly). By the prices of the start it made 141'000 sardines for the last Wolf tablets: 295 h
import sys
d = sys.argv[1] + '/'; f = d + 'planner.js'; s = open(f).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a)); s = s.replace(a, b)
rep("return ins(this.master(st, T.mskill[m])); for (const [s, x] of G.fill || [])", "return ins(this.master(st, T.mskill[m], pl)); for (const [s, x] of G.fill || [])")
rep("case 'mxp': return ins(this.masts(st, what, Math.min(this.xpt[98], amt + 1e-3)));", "case 'mxp': return ins(this.masts(st, what, Math.min(this.xpt[98], amt + 1e-3), pl));")
rep("return ins(this.masts(st, m, this.X(Math.min(99, this.level(st.mxp[m]) + amt - this.total(st, what))) + 1e-3)) }", "return ins(this.masts(st, m, this.X(Math.min(99, this.level(st.mxp[m]) + amt - this.total(st, what))) + 1e-3, pl)) }")
rep("  filler(st, m, x) {\n    const s = this.T.mskill[m], l = this.fill_ && this.fill_[s];", "  filler(st, m, x, pl = null) {      // pl: the changed plan that lacks it\n    const s = this.T.mskill[m]; let l = this.fill_ && this.fill_[s];")
rep("up = st.xp[s] < lv ? this.train_t(st, s, lv) : 0; let b = null; for (const [w, a, rq] of l) {", "up = st.xp[s] < lv ? this.train_t(st, s, lv) : 0; if (pl && this.told_(pl)) l = this.justly(pl, st, l.filter(z => !this.trains(z[1], m)).map(z => [z[1], z[0], z[2], 0]), need, (a, r) => r.pool, ['pool', s, 0]).map(z => [z[1], z[0], z[2]]); let b = null; for (const [w, a, rq] of l) {")
rep("  masts(st, m, x) {\n    const T = this.T; if (T.mskill[m] !== this.AGI) { const f = this.filler(st, m, x); if (f) { const t = this.owntime(st, m, x);", "  masts(st, m, x, pl = null) {\n    const T = this.T; if (T.mskill[m] !== this.AGI) { const w = this.inways(pl, st, m, x); if (w.length) { const f = this.filler(st, m, x, pl), c = w.map(([t, a]) => [t, a]); if (f) c.push(f); return [this.do(this.pick(c)[1], ['mxp', m, x])] } const f = this.filler(st, m, x); if (f) { const t = this.owntime(st, m, x);")
rep("  mast(m, x) { const T = this.T,", """  /* ways to train mastery m itself up to x with what their materials really take at this place of a changed plan: [[seconds, action], ..]; none: it is no such plan */
  inways(pl, st, m, x) {
    const l = pl && this.told_(pl) && this.T.mskill[m] !== this.AGI ? (this.mway[m] || []).filter(z => z[0] < 1e15) : NONE_; if (!l.length) return l; const c = this.mcost[m], q = Math.max(1, c < 1e15 ? this.owntime(st, m, x) / c : x - st.mxp[m])
    return this.justly(pl, st, l.map(z => [z[1], z[0], z[1].reqs || NONE_, 0]), q, (a, r) => { if (a.m === m || !r.per) return r.mxp; const z = r.per.find(z => z[0] === m); return z ? z[1] : 0 }, ['mxp', m, x]).map(z => [z[1] * q + this.ulock(st, z[2]), z[0]]).filter(z => z[0] < 1e15)
  }
  mast(m, x, pl = null, st = null) { const own = pl ? this.inways(pl, st, m, x) : NONE_; if (own.length) return this.do(this.pick(own)[1], ['mxp', m, x]); const T = this.T,""")
rep("  master(st, s) {\n", "  master(st, s, pl = null) {      // pl: the changed plan that lacks them\n")
rep("if (c.length) { const z = this.pick(c)[2]; return [this.mast(z.m, z.x)] } return [this.do(f[1], ['pool', s, 0])]", "if (c.length) { const z = this.pick(c)[2]; return [this.mast(z.m, z.x, pl, st)] } return [this.do(f[1], ['pool', s, 0])]")
rep("    const best = Math.min(...l.map(z => z.w)), c = o.filter(z => z.w <= best * 3);", "    if (pl && this.told_(pl)) { const c = []; for (const z of o.slice().sort((a, b) => a.w - b.w).slice(0, 8)) if (!this.fallow(st, s, z.m)) for (const [t, a] of this.inways(pl, st, z.m, z.x)) c.push([t / Math.max(1, z.x - st.mxp[z.m]), a, z]); if (c.length) { const y = this.pick(c); return [this.do(y[1], ['mxp', y[2].m, y[2].x])] } }\n    const best = Math.min(...l.map(z => z.w)), c = o.filter(z => z.w <= best * 3);")
open(f, 'w').write(s)

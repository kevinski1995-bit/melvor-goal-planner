# p35e: playing on credit (loan) does not ask what the sources of a missing thing cost right now (planner.js: lack, hungry): the price of the materials is enough there
import sys
d = sys.argv[1]; s = open(f'{d}/planner.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
rep("  lack(st, a, why, k, u, sec, vi = 0) {\n    const T = this.T,", "  lack(st, a, why, k, u, sec, vi = 0) {      // on credit (lends) the price of the materials is enough: what a source costs right now takes long to find out\n    const now = this.lends ? (i, q) => q * this.unit(i) : (i, q) => this.now(st, i, q), T = this.T,")
rep("c.push([this.now(st, e.i, 10), e.i, n])", "c.push([now(e.i, 10), e.i, n])")
rep("t = this.now(st, i, q); if (!top || t < top[0]) top = [t, i, q]", "t = now(i, q); if (!top || t < top[0]) top = [t, i, q]")
rep("const b = T.bonepts.map(([i, h]) => [this.now(st, i, Math.max(1, r.pp * rest / this.bonePt[i])), i])", "const b = T.bonepts.map(([i, h]) => [now(i, Math.max(1, r.pp * rest / this.bonePt[i])), i])")
rep("dear(this.now(st, i, Math.max(1, q * rest)), { pot: -1 });", "if (!this.lends) dear(now(i, Math.max(1, q * rest)), { pot: -1 });")
rep("if (own || v.fam.some(f => T.cfam[f].i === i)) dear(this.now(st, i, Math.max(1, -this.item(r, i) * rest)), own ? { con: -1 } : { fam: [] });", "if (!this.lends && (own || v.fam.some(f => T.cfam[f].i === i))) dear(now(i, Math.max(1, -this.item(r, i) * rest)), own ? { con: -1 } : { fam: [] });")
rep("    for (const z of c) { const n = Math.max(1, hp(rest) / heal(z[1])), x = this.now(st, z[1], n)", "    if (!this.lends) for (const z of c) { const n = Math.max(1, hp(rest) / heal(z[1])), x = this.now(st, z[1], n)")
open(f'{d}/planner.js', 'w').write(s); print('ok')

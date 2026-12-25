# p36i: what a block for experience lacks is often made by the very same skill (bars for Smithing, tablets for Summoning, headless arrows): making it brings a part of the experience, so less of it is needed than the block asks for
import sys
d = sys.argv[1]; s = open(f'{d}/planner.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("      case 'item': {\n", "      case 'item': {\n        if (g[k] && g[k].k === 'do' && g[k].a !== 'AGI' && g[k].u[0] === 'xp' && amt > 0) amt *= this.selfpaid(st, g[k], what)\n")
rep("  trainer(st, s, x, pl = null) {", """  /* block x trains a skill and lacks item i, which the same skill makes: the share that is needed, since making it brings experience, too */
  selfpaid(st, x, i) {
    const s = x.u[1], a = this.act(x.a); if (a.kind === 'combat') return 1; let b = null; for (const z of this.src_.item.get(i) || []) if ((!b || z[1] < b[1]) && z[2].every(q => this.has(st, q))) b = z; if (!b || b[0].skill !== s || b[0].kind === 'combat') return 1
    const r = this.rec(st, b[0], 0, NOGEAR), R = this.rec(st, a, x.c || 0, NOGEAR), q = this.item(r, i), c = -this.item(R, i), e = this.xpr(a, R, s), f = this.xpr(b[0], r, s); return q > 0 && c > 0 && e > 0 && f > 0 ? Math.min(1, 1.01 * e / c / (e / c + f / q)) : 1
  }
  trainer(st, s, x, pl = null) {""")
open(f'{d}/planner.js', 'w').write(s); print('ok')

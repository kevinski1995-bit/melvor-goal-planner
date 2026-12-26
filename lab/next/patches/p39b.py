# p39b: the first moment of a beginning (derby) also buys gloves and lets steps earn on the side (vend) and tries other monsters, styles and prayers for its long fights (fray)
import sys
f = sys.argv[1] + '/search.js'; s = open(f).read()
a = "z.p = this.forgo(this.outfitting(this.leavings(z.p, 0.15 * d), 0.2 * d), 0.25 * d, () => {}).p }"
assert s.count(a) == 1
s = s.replace(a, "z.p = this.outfitting(this.leavings(z.p, 0.1 * d), 0.1 * d); z.p = this.fray(this.vend(z.p, 0.15 * d), 0.2 * d); z.p = this.forgo(z.p, 0.2 * d, () => {}).p }")
b = "z.p = this.strive(z.p, first ? 0.4 * d : d)"
assert s.count(b) == 1
s = s.replace(b, "z.p = this.strive(z.p, first ? Math.max(0.25 * d, d - (Date.now() - t) / 1000) : d)")
open(f, 'w').write(s)

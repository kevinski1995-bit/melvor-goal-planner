#!/usr/bin/env python3
# p36v: derby: strive instead of brush in the first moment of a beginning (fm.js: 0 to 2.5 % shorter in less time)
import sys, os
D = sys.argv[1]; f = os.path.join(D, 'search.js'); t = open(f).read()
a = "z.p = first ? this.brush(this.forgo(this.outfitting(this.leavings(z.p, 0.15 * d), 0.2 * d), 0.25 * d, () => {}).p, 0.4 * d) : this.strive(z.p, d); if (first) z.S.todo = z.S.todo.filter(m => m !== 'left' && m !== 'tools');"
b = "{ if (first) { z.S.todo = z.S.todo.filter(m => m !== 'left' && m !== 'tools'); z.p = this.forgo(this.outfitting(this.leavings(z.p, 0.15 * d), 0.2 * d), 0.25 * d, () => {}).p } z.p = this.strive(z.p, first ? 0.4 * d : d) }"
assert t.count(a) == 1; open(f, 'w').write(t.replace(a, b)); print('ok')

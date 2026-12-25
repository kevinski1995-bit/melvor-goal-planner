#!/usr/bin/env python3
# p36x: a row of packs of gloves is paid by one step for money, not by one step for each pack
import sys, os
D = sys.argv[1]; f = os.path.join(D, 'planner.js'); t = open(f).read()
a = "        const x = g[k], p = g[k - 1]; const cg = this.cg_ ?? this.cg; if (x.k === 'do' && x.u[0] === 'sec' && amt * cg > 2 * x.u[2])"
assert t.count(a) == 1
b = "        const x = g[k], p = g[k - 1]; if (x.k === 'glove') { let r = k + 1; while (r < g.length && g[r].k === 'glove' && g[r].i === x.i) r++; amt += (r - k - 1) * this.glovePrice(st, x.i) }      // (all packs of a row at once)\n        const cg = this.cg_ ?? this.cg; if (x.k === 'do' && x.u[0] === 'sec' && amt * cg > 2 * x.u[2])"
open(f, 'w').write(t.replace(a, b)); print('ok')

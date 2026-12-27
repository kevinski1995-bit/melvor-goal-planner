#!/usr/bin/env python3
"""p56s: js55r -> js55s. rounds: packs a block asks for again after they were taken out stay (the repair went round in circles); makeup: what is no longer bought needs no money"""
import sys, shutil, os
S, D = '/tmp/m17/js55r', '/tmp/m17/js55sb'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('planner.js', "const F = B.funds ||= B.snap.map(x => this.funds(x[1])), paid = new Set(g.slice(0, z.k)); let done = 0; now = this.funds(s)      // done: purchases that come earlier now",
  "const F = B.funds ||= B.snap.map(x => this.funds(x[1])), paid = new Set(g.slice(0, z.k)), left = new Set(g); let done = 0; now = this.funds(s)      // done: purchases that come earlier now, or not at all any more")
r('planner.js', "if (paid.has(x)) done += Math.max(0, F[m] - F[m + 1]);", "if (paid.has(x) || x.k !== 'do' && !left.has(x)) done += Math.max(0, F[m] - F[m + 1]);")
print('js55s ok')

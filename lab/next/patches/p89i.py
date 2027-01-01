# p89i.py (129): a step for money may only use up what was brought for it (h), never the old stock. When tablets for such a step are made in one go with those for the long training after it, all of them come from things that are gathered anew, while the old stock lies there to the end (15 hours of Raw Fanfish next to 15'000 in the bank). medley: the same recipe without that bond counts as another recipe, as far as the old stock of it is never used
import sys
J = sys.argv[1].rstrip('/') + '/'
def rep(f, a, b, n=1):
    s = open(J + f).read(); assert s.count(a) == n, (f, s.count(a), a[:80]); open(J + f, 'w').write(s.replace(a, b))
rep('search.js', "const made = f => L.reduce((n, z) => n + Math.max(0, z.left - (1 - f) * z.by) / z.v, 0); if (!(made(1) > 0.02 * N)) continue;",
    "if (x.h && Math.min(low[m], this.heldof(st, m)) > 0.02 * N * per) L.unshift({ b: a, c: x.c || 0, j: m, v: per, left: Math.min(low[m], this.heldof(st, m)), by: 0 });      // (its own recipe from the old stock: only what steps for money use up has to be new, and the repair brings that back)\n      const made = f => L.reduce((n, z) => n + Math.max(0, z.left - (1 - f) * z.by) / z.v, 0); if (!(made(1) > 0.02 * N)) continue;")
rep('search.js', "if (K.get(i).length < 2) continue\n        const st = p.snap[k][1], N = ", "if (K.get(i).length < 2 && !x.h) continue\n        const st = p.snap[k][1], N = ")
print('ok')

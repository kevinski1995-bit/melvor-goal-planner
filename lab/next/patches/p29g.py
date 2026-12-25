# p29g.py <js dir>: more of a thing from a block long before the one that lacks it lies in the bank all that time (a place of its own, 5M GP late in a game): only where it takes clearly longer here than there
import sys
d = sys.argv[1] + '/'; f = d + 'planner.js'; s = open(f).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
sub("pl.snap[k][0] - pl.snap[p + 1][0] > 3600 + 0.05 * pl.snap[k][0] && this.now(st, i, amt) < 3600 ? p === k - 1", "pl.snap[k][0] - pl.snap[p + 1][0] > 3600 + 0.05 * pl.snap[k][0] && this.now(st, i, amt) < Math.max(3600, FAR * this.there(pl, p, i, amt)) ? p === k - 1")
sub("  /* block p makes item i, but far too slowly for n more of it", """  /* seconds that n more of item i would take in block p, by what it made */
  there(pl, p, i, n) { const [t0, a] = pl.snap[p], [t1, b] = pl.snap[p + 1], q = b.items[i] - a.items[i]; return q > 1e-9 ? n * (t1 - t0) / q : Infinity }
  /* block p makes item i, but far too slowly for n more of it""")
sub("const TAP = +(process.env.TAP ?? 0.5)", "const FAR = +(process.env.FAR ?? 1.2), TAP = +(process.env.TAP ?? 0.5)")
open(f, 'w').write(s)

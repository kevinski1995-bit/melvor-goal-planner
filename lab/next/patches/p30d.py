# p30d.py <js dir>: quest judges a try by what is left over after it: in a plan of thousands of hours `excess` gets most of the loss of the first repair back, but not within 20 s
import sys
F = sys.argv[1] + '/search.js'; s = open(F).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
rep("if (y && y.T < 1.006 * p.T) y = this.excess(y, Math.min(20, Math.max(6, 3e-6 * p.T)))",
    "if (y && y.T - p.T < Math.max(0.002 * p.T, 0.7 * this.spilt(y))) for (let c = 0; c < 10; c++) { const gap = y.T - p.T, was = y.T; y = this.excess(y, Math.min(20, Math.max(6, 3e-6 * p.T))); if (y.T < p.T - 5 || !(was - y.T > 0.12 * gap) || Date.now() > S.until + 20000) break }")
rep("quest: [this.T.step ? 12 : 30, ", "quest: [this.T.step ? 12 : Math.min(180, Math.max(30, 8e-6 * best.T)), ")
open(F, 'w').write(s)

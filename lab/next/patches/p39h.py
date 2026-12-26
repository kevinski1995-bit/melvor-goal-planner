# p39h: after a comparison of several beginnings (derby) `omit` and the other stored plans get a small share of the time as long as they find nothing
import sys
f = sys.argv[1] + '/search.js'; s = open(f).read()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
r("omit: [Math.max(1.5, Math.min(7, best.genes.length / 40)),", "omit: [Math.max(1.5, Math.min(S.calm ? 2.5 : 7, best.genes.length / 40)),")
r("best.T > 3.6e5 && best.genes.length > 100 && (S.odd = !S.odd)) m = 'omit'", "best.T > 3.6e5 && best.genes.length > 100 && (!S.calm || thrives('omit', 0.05, 0.2)) && (S.odd = !S.odd)) m = 'omit'")
r("(S.calm ? S.dry > 6 && (S.count.seed ? S.count.seed[1] : 0) < 0.08 * S.all :", "(S.calm ? S.dry > 6 && (S.count.seed ? S.count.seed[1] : 0) + 5 < 0.06 * S.all :")
open(f, 'w').write(s)

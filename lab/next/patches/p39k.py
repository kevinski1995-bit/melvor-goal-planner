# p39k: in plans under 100 h the fights take turns with the other work (2 s each) instead of coming first for 6 s at a time: they cut the plan into many pieces, and `anneal` and lines of their own found less afterwards
import sys
f = sys.argv[1] + '/search.js'; s = open(f).read()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
r("const c = S.count[m] ||= [0, 0, 0]; c[0]++; c[1] += (now() - t) / 1000; if (q < was) c[2] += Math.log(was / q) }", "const c = S.count[m] ||= [0, 0, 0]; S.last = m; c[0]++; c[1] += (now() - t) / 1000; if (q < was) c[2] += Math.log(was / q) }")
r("> 0.4) && left > 0.3 && ((S.still ?? 0) < 4 ? (S.frays || 0) < Math.max(25, 0.3 * S.all) :", "> 0.4) && left > 0.3 && ((S.still ?? 0) < 4 ? (S.frays || 0) < Math.max(25, 0.3 * S.all) && !(S.last === 'zeal' && best.T < 3.6e5) :")
r("Math.min((S.frays || 0) < 25 ? 6 : 2, left)", "Math.min((S.frays || 0) < 25 && best.T > 3.6e5 ? 6 : 2, left)")
open(f, 'w').write(s)

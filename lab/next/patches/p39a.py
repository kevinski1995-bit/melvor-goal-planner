# p39a: after a comparison of several beginnings (derby) the other stored plans are only made to fit when nothing else gains: six of them took 21 of 27 s and gained nothing
import sys
f = sys.argv[1] + '/search.js'; s = open(f).read()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
r("const S = this.lines = l[0].S; S.begun = 0;", "const S = this.lines = l[0].S; S.begun = 0; S.calm = true;")
r("if (S.open.length && left > 0.5 && S.count.forgo && (S.dry > 1 || R.next() < 0.3)) {      // a stored plan that is not made to fit yet", "if (S.open.length && left > 0.5 && S.count.forgo && (S.calm ? S.dry > 6 && (S.count.seed ? S.count.seed[1] : 0) < 0.08 * S.all : S.dry > 1 || R.next() < 0.3)) {      // a stored plan that is not made to fit yet (calm: several beginnings were compared, the others only when nothing else gains)")
open(f, 'w').write(s)

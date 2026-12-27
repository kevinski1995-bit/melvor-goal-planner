# p57p: outlay with the price of the plan (costof) where that is known: the price of a new game (unit) is a hundred thousand seconds for what only a late game brings, though it often falls by the way
import sys
d = sys.argv[1]
def rep(f, pairs):
    s = open(d + '/' + f, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:90])
        s = s.replace(a, b)
    open(d + '/' + f, 'w', encoding='utf8').write(s)
rep('search.js', [("if (n > 0) t += n * Math.min(this.unit(i), 1e5) }", "if (n > 0) t += n * Math.min(this.unit(i), this.costof(p, i), 1e5) }")])

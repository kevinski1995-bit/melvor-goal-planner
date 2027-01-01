# shares of the search: moves that took a quarter of the time for a hundredth of the gain (68 lists, cmp134) keep a smaller least share; the larger share while they gain more per second than the rest stays
import sys
J=sys.argv[1]; p=J+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:90]); s=s.replace(a,b)
r("(S.count.renounce ? S.count.renounce[1] : 0) < 1.5 + 0.06 * S.all)", "(S.count.renounce ? S.count.renounce[1] : 0) < 1.5 + 0.02 * S.all)")
r("thrives('sole', 0.03, 0.2)", "thrives('sole', 0.01, 0.2)")
r("(S.count.seed ? S.count.seed[1] : 0) + 5 < 0.06 * S.all", "(S.count.seed ? S.count.seed[1] : 0) + 5 < 0.02 * S.all")
r("(!long || thrives('line', 0.05, 0.25))", "(!long || thrives('line', 0.015, 0.25))")
r("(!long || thrives('anneal', 0.04, 0.25))", "(!long || thrives('anneal', 0.01, 0.25))")
open(p,'w').write(s); print('ok')

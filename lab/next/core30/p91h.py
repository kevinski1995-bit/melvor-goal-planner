# 162: every kind of Bear tablet takes its own herb. Only the first (50 Garum) was charged when herbs are counted, the other seven were free: 2 Mantalyme .. 7 Barrentoe
import sys
J=sys.argv[1]; p=J+'/core.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:80]); s=s.replace(a,b)
r("""/:Bear~?$/.test(a.key) ? [0, 50] :""", """/:Bear(#\\d)?~?$/.test(a.key) ? BEARS[+(/#(\\d)/.exec(a.key) || [0, 0])[1]] :""")
r("""/* with T.farm (from a running game: what stands on the plots and what they yield) herbs are goods""", """/* what a batch of Bear tablets takes of each herb: 1000 GP worth of it, a herb counts for 20 GP at least. The recipe is the number of the herb */
const BEARS = [1, 9, 20, 40, 80, 150, 210, 330].map((gp, n) => [n, 1000 / Math.max(20, gp)])
/* with T.farm (from a running game: what stands on the plots and what they yield) herbs are goods""")
open(p,'w').write(s); print('ok')

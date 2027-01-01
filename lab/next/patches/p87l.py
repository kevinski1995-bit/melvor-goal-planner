"""p87l: Denkfehler 85: `reseed` tried a few more seeds only with the steps as they were before the repair; where that did not come out it gave up, and the herbs were stolen for hours although three seeds would do. Then the mended steps less the stealing. And as few seeds as will do are looked for from below"""
import sys
d = sys.argv[1]; f = d + '/search.js'; s = open(f).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
rep("""     raw: gives the steps as they were before the repair that has put the stealing in, with what it bought for it (without: the steps of p, less the stealing) */""",
    """     raw: gives the steps as they were before the repair that has put the stealing in, with what it bought for it (without, or where these do not come out: the steps of p, less the stealing) */""")
rep("""due = this.due; let best = p
    const go = l => {""", """due = this.due; let best = p, own = raw
    const go = l => {""")
rep("""y = raw ? raw() : g.filter(x => !drop.has(x)).map(x => ({ ...x }))""", """y = own ? own() : g.filter(x => !drop.has(x)).map(x => ({ ...x }))""")
rep("""      const ok = go(L.map(z => [z, z.n])); if (!ok && L.length > 1) for (const z of L) if (Date.now() < end) go([[z, z.n]])
      if (best !== p && L.length === 1 && Date.now() < end) go([[L[0], Math.ceil(L[0].top + 0.35 * (L[0].n - L[0].top))]])      // (as few as will do, with some to spare)""",
    """      for (let j = 0; j < 2; j++) { const ok = go(L.map(z => [z, z.n])); if (!ok && L.length > 1) for (const z of L) if (Date.now() < end) go([[z, z.n]]); if (best !== p || !own || Date.now() > end) break; own = null }
      if (best !== p && L.length === 1) for (const n of [Math.ceil(L[0].top + 3), Math.ceil(L[0].top + 0.35 * (L[0].n - L[0].top))]) if (n < L[0].n && Date.now() < end && go([[L[0], n]])) break      // (as few as will do, with some to spare)""")
open(f, 'w').write(s)

# p57q: outlay counts the materials that were made or gathered on purpose (blocks that end with so many pieces), at the price of this plan. The price of a new game (unit) is a hundred thousand seconds for what only a late game brings, though it falls by the way
import sys
d = sys.argv[1]
def rep(f, pairs):
    s = open(d + '/' + f, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:90])
        s = s.replace(a, b)
    open(d + '/' + f, 'w', encoding='utf8').write(s)
rep('search.js', [("""  /* seconds step k takes together with what its materials took: half an hour of the Farming Potion is two days of Snape Grass */
""", """  /* seconds step k takes together with what its materials took, as far as they were made or gathered on purpose: half an hour of the Farming Potion is two days of Snape Grass */
"""), ("if (n > 0) t += n * Math.min(this.unit(i), 1e5) } return t }", "if (!(n > 0)) continue; const c = this.costof(p, i), l = p.cost_.by.get(i); if (!l || !(c < Infinity)) continue; let m = 0; for (const b of l) if (b < k) m += p.snap[b + 1][1].items[i] - p.snap[b][1].items[i]; t += c * Math.min(n, Math.max(0, m)) } return t }")])

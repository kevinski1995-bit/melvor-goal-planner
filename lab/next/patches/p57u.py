# p57u: betimes as a job of grind, too: until now only groom called it, half a second for a plan of 900 blocks
import sys
d = sys.argv[1]
def rep(f, pairs):
    s = open(d + '/' + f, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:90])
        s = s.replace(a, b)
    open(d + '/' + f, 'w', encoding='utf8').write(s)
rep('search.js', [
 ("...this.T.step ? ['clearing'] : [], 'assay', 'ripen',", "...this.T.step ? ['clearing'] : [], 'betimes', 'assay', 'ripen',"),
 ("tidy: [6, (p, s) => this.tidy(p, s)], omit: [6,", "tidy: [6, (p, s) => this.tidy(p, s)], betimes: [5, (p, s) => this.betimes(p, s)], omit: [6,"),
])

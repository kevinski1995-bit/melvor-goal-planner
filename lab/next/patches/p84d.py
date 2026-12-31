# p84d: a long plan does not begin its work with `sow` any more when hardly any of its time goes into fetching herbs: 15 to 29 s that never brought anything for plans that come from a stored one (cmp51, 31.12.)
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('search.js')
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
r("first: [...this.spare_(best) ? ['quaff'] : [], ...this.farm !== null ? ['sow'] : [],", "first: [...this.spare_(best) ? ['quaff'] : [], ...this.farm !== null && this.gleans(best) > 0.02 ? ['sow'] : [],")
wr('search.js', s)

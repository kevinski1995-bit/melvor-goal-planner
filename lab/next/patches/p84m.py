# p84m: `closing` (p84j) crashed when the last training was one that a fight can do as well (a fight has no list of gear: "reading 'length'", Herblore 97 + 10M GP + Attack 70 in the middle of the game, cmp66): fights are left out, their gear belongs to the variant
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('search.js')
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
r("const a = z[0], c = z[3] || 0; if (a.key === x.a && c === (x.c || 0) || !z[2].every(q => q[0] === 2 || this.has(st, q))) continue; const r = this.rec(st, a, c, this.gearFor(st, a, c, x.u)), v = r ? this.xpr(a, r, s) : 0;", "const a = z[0], c = z[3] || 0; if (!a.gear || a.key === x.a && c === (x.c || 0) || !(z[2] || []).every(q => q[0] === 2 || this.has(st, q))) continue; const r = this.rec(st, a, c, this.gearFor(st, a, c, x.u)), v = r ? this.xpr(a, r, s) : 0;")
wr('search.js', s)

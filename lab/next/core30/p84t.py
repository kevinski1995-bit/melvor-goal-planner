# p84t: `recover` (Denkfehler 50, second part): its moves repair the plan as one that was just made over (fresh_, the first pick at every choice: temp 16), as the loan before them did. Without that Herblore 99 + Cooking 99, cut at 290, stayed at 124.6 h
# (the rest of the plan: 118.5 h), with it 118.5 h after 0.3 s. What is still too long then goes through the moves once more in the usual way
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('search.js')
x = "for (const f of L) { if (!(p.T > 1.002 * was + 30) || Date.now() > end) break; const q = f(p); if (q && this.score(q) < this.score(p)) p = q; stat.push(Math.round(p.T)) } return p"
assert s.count(x) == 1, s.count(x)
s = s.replace(x, "const over = this.fresh_, temp = this.temp; try { for (const [a, b] of [[true, 16], [over, temp]]) { this.fresh_ = a; this.temp = b; for (const f of L) { if (!(p.T > 1.002 * was + 30) || Date.now() > end) break; const q = f(p); if (q && this.score(q) < this.score(p)) p = q; stat.push(Math.round(p.T)) } } } finally { this.fresh_ = over; this.temp = temp } return p")
wr('search.js', s)

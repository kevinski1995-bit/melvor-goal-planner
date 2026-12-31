# p84u: Denkfehler 54. A fight with two familiars, one of which has run out, goes on with the other one (as in the game), not without any: in Alle Skills 99, cut at 540, 51'800 Golbin Thief tablets were left over and 2.6M Summoning XP had to be trained at the end (698 h instead of 671.5 h)
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('planner.js')
x = "v.fam.some(f => this.T.cfam[f].i === i) ? this.vary(v, { fam: [] }) : vi }"
assert s.count(x) == 1, s.count(x)
s = s.replace(x, "v.fam.some(f => this.T.cfam[f].i === i) ? this.vary(v, { fam: v.fam.filter(f => this.T.cfam[f].i !== i) }) : vi }")
wr('planner.js', s)

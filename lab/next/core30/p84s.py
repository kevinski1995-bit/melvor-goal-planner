# p84s: Denkfehler 53 (31.12.): what a shop asks for (Township 95 and 95 tasks, a dungeon that was cleared) was part of the price even when it was there long ago. Nobody can plan a level of Township, so the outfits and the Skilling Outfit Upgrade cost BIG
# in the price list, and everything that is made of them (Skiller's Hat, Body, Leggings, Boots: 11 pieces and the upgrade each) was never looked at (estimate, shelf)
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('planner.js')
x = "shelf.push([i, gp, q, cost, rq.filter(z => z[0] === 2)])"
assert s.count(x) == 1
s = s.replace(x, "shelf.push([i, gp, q, cost, rq.filter(z => z[0] === 2 && !this.has(st, z))])")
wr('planner.js', s)

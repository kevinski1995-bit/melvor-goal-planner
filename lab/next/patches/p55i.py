#!/usr/bin/env python3
"""p55i.py <js dir>: gloves of which a step uses less than a quarter go also if the plan is a little longer without them: at most a second per 1000 GP that they cost, two minutes or 0.2 % of the plan. "500 Mining Gloves for 75'000 GP" and then
20 ores in 54 s (Herblore 70): GP that are left at the end count for nothing in the plan, but the player has a use for them"""
import sys
d = sys.argv[1].rstrip('/')
def patch(f, l):
    s = open(f).read()
    for a, b in l:
        c = s.count(a); assert c == 1, (f, c, a[:90]); s = s.replace(a, b)
    open(f, 'w').write(s)
patch(d + '/search.js', [
 ("q.genes.splice(j, 1); if (this.repair(q, p.T - 1, j, 30) && this.score(q) < this.score(p) - 1) {",
  "q.genes.splice(j, 1); const lax = Math.min(120, 2e-3 * p.T, (this.funds(S[j][1]) - this.funds(S[j + 1][1])) / 1000) - 1; if (this.repair(q, p.T + lax, j, 30) && this.score(q) < this.score(p) + lax) {"),
])

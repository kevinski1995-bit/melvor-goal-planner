# p36p: a list that has every part of the goal is made to fit once only, the second time is for lists where a part is missing or too short
import sys
d = sys.argv[1]; s = open(f'{d}/search.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("if (ok && a.T < 18000 || this.due && Date.now() > this.due", "if (ok && (a.T < 18000 || this.entire(g)) || this.due && Date.now() > this.due")
rep("  /* A list of blocks made to fit: with the prices of the start, which is quick, and for plans of hours again", """  /* does the list bring every skill and mastery of the goal to the end itself? */
  entire(g) { const s0 = this.start_, to = (k, i, x) => g.some(y => y.k === 'do' && y.u[0] === k && y.u[1] === i && y.u[2] >= x - 1); return g.length > 0 && this.goal.xp.every(([s, x]) => s0.xp[s] >= x - 1 || to('xp', s, x)) }
  /* A list of blocks made to fit: with the prices of the start, which is quick, and for plans of hours, where a part of the goal is missing, again""")
rep("if (!z.fresh && z.p.T > 18000 && Date.now() < this.due) {", "if (!z.fresh && z.p.T > 18000 && Date.now() < this.due && !this.entire(z.g)) {")
open(f'{d}/search.js', 'w').write(s); print('ok')

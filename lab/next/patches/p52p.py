# p52p: a fight that goes on without prayers, potion or tablets costs more food, too: `dear` and `spare` count it
import sys
p = sys.argv[1] + '/planner.js'; s = open(p).read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
r("""  /* no food for what the block costs in hitpoints */
  hungry(st, a, r, k, u, sec) {""", """  /* seconds it takes to gather the food for q hitpoints (a meal heals no more than ch) */
  fodder(st, q, ch) {
    if (!(q > 0)) return 0; let best = 1e18; const c = []; for (const [i, h] of this.T.food) { const x = this.unit(i); if (x < 1e16) c.push([x / Math.min(h, ch), i, Math.min(h, ch)]) } c.sort((x, y) => x[0] - y[0])
    for (let n = 0; n < c.length && n < 3; n++) best = Math.min(best, this.now(st, c[n][1], Math.max(1, q / c[n][2]))); return best < 1e16 ? best : 0
  }
  /* no food for what the block costs in hitpoints */
  hungry(st, a, r, k, u, sec) {""")
r("""e.spare = long * Math.max(0, y - 1); e.side""", """e.spare = long * Math.max(0, y - 1) + this.fodder(st, (f.need * Math.max(1, y) - r.need) * long, r.stats ? r.stats.ch : r.ch); e.side""")
r("""z.c = this.vary(this.vars[vi], o); if (z.c !== vi) throw z } }      // costs more than half the fight: better without""",
  """z.c = this.vary(this.vars[vi], o); if (z.c !== vi && !(loss(z.c) > t)) throw z } }      // costs more than half the fight: better without""")
r("""    const dear = (t, o) => {""", """    const loss = c => { const f = this.fight(st, a, lv, this.worn(st), undefined, i => st.items[i] > 1e-9, c); if (typeof f === 'string') return f === 'no' || f === 'food' ? 1e18 : 0; const w = this.worth(a, f, u); if (!(w > 0)) return 1e18; const y = Math.max(1, this.worth(a, r, u) / w); return rest * (y - 1) + this.fodder(st, (f.need * y - r.need) * rest, r.stats ? r.stats.ch : r.ch) }      // seconds that going without costs: the fight takes longer and needs more food
    const dear = (t, o) => {""")
open(p, 'w').write(s)

#!/usr/bin/env python3
"""p55j.py <js dir>: for a large amount of GP also the simplest plans that need training first: the best source of every skill, all the way to the end. 10 million GP in the rebuilt game took 31 to 32 h (theft) or 28 h (potions), as chance had it:
the start that is stored for it is theft. The worker gives it a line of its own (afresh) after a third of the time (pmc117.py): put among the other lines from the start (js54q) it drew all of the time, and 50 million GP became 60 instead of 50 h"""
import sys
d = sys.argv[1].rstrip('/')
def patch(f, l):
    s = open(f).read()
    for a, b in l:
        c = s.count(a); assert c == 1, (f, c, a[:90]); s = s.replace(a, b)
    open(f, 'w').write(s)
patch(d + '/search.js', [
 ("""    } return l.slice(0, max)
  }
  /* several first plans, each brushed""", """    } return l.slice(0, max)
  }
  /* The same with what has to be learned first: the best source of each skill, whatever it asks for. The repair does the training. For a line of its own beside the search, see afresh */
  solos(max = 1, secs = 2, not = undefined) {
    const st = this.start_, seen = new Set([not]), l = [], end = Date.now() + 1000 * secs; let cap = Infinity
    for (const z of this.src(st, 'gp', 0).filter(z => z[1] > 0 && z[1] < 1e6).sort((a, b) => a[1] - b[1])) {
      const s = z[0].kind === 'combat' ? 'fight' : z[0].skill; if (seen.has(s) || Date.now() > end) continue; seen.add(s); const p = this.plan([this.do(z, ['goal'])]); if (!this.repair(p, cap, 0, 600)) continue; l.push(p); l.sort((a, b) => a.T - b.T); if (l.length >= max) cap = 1.2 * l[max - 1].T
    } return l.slice(0, max)
  }
  /* the skill that makes most of the GP of a plan */
  breadwin(p) { const m = new Map(); let b; p.genes.forEach((x, k) => { if (x.k !== 'do') return; const a = this.act(x.a), s = a.kind === 'combat' ? 'fight' : a.skill, g = this.funds(p.snap[k + 1][1]) - this.funds(p.snap[k][1]); if (g > 0) { m.set(s, (m.get(s) || 0) + g); if (b === undefined || m.get(s) > m.get(b)) b = s } }); return b }
  /* several first plans, each brushed"""),
])

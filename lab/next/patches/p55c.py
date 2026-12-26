#!/usr/bin/env python3
"""p55c.py <search.js>: `lastly`: the last step of a plan ends with what the goal asks for. A beginning taken from another plan ended with a number of GP or XP that happens to be where the goal is met ("CHEF until 2'700'784 GP" for 200 Shark)"""
import sys
f = sys.argv[1]; s = open(f).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (c, a[:90]); s = s.replace(a, b)
rep("return this.orderly(p, 0.4 * secs)\n    } finally", "return this.orderly(this.lastly(p), 0.4 * secs)\n    } finally")
rep("""  /* The same plan in an order that a player understands:""", """  /* The last step ends with what the goal asks for. One that comes from another plan ended with a number of GP or XP that happens to be where the goal is met ("CHEF until 2'700'784 GP" for 200 Shark) */
  lastly(p) {
    const G = this.goal, N = p.genes.length, x = p.genes[N - 1]; if (!(p.snap.length > N) || !x || x.k !== 'do' || x.a === 'AGI' || x.h || x.u[0] === 'goal' || x.u[0] === 'gp' && G.gp > 0 || this.asks()(x)) return p
    const a = p.snap[N - 1][1], l = [...G.xp.filter(z => a.xp[z[0]] < z[1] - 1e-6).map(z => ['xp', z[0], z[1]]), ...G.items.filter(z => a.items[z[0]] < z[1] - 1e-9).map(z => ['have', z[0], z[1]]), ...G.mxp.filter(z => a.mxp[z[0]] < z[1] - 1e-6).map(z => ['mxp', z[0], z[1]])], plain = !(G.gp > 0) && !(G.fill || []).length && !(G.own || []).length
    for (const u of [...(plain && l.length === 1 ? l : []), ['goal']]) { const q = this.clone(p); q.genes = p.genes.slice(); q.genes[N - 1] = { ...x, u }; try { this.simulate(q, N - 1, p.T + 1); if (q.T <= p.T + 0.5) return q } catch (e) { if (!(e instanceof Short)) throw e } }
    return p
  }
  /* The same plan in an order that a player understands:""")
open(f, 'w').write(s)

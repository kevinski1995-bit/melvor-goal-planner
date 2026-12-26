#!/usr/bin/env python3
"""p55h.py <js dir>: a step that trains ends with what it trains. "Mummy until 80 Amulets of Strength" stood in the plan for Slayer 50, and nobody wears or sells them: the end came from another plan where that number happened to fit"""
import sys
d = sys.argv[1].rstrip('/')
def patch(f, l):
    s = open(f).read()
    for a, b in l:
        c = s.count(a); assert c == 1, (f, c, a[:90]); s = s.replace(a, b)
    open(f, 'w').write(s)
patch(d + '/search.js', [
 ("""  /* A plan as the player sees it, before it is shown:""", """  /* A step that ends with a thing that no later step uses (80 amulets of strength from mummies) is there for the experience, or it would be gone by now: it ends with that. It lasts exactly as long, only the words are others */
  purpose(p, secs = 0.3) {
    if (!(p.snap.length > p.genes.length)) return p; const end = Date.now() + 1000 * secs, M = this.purposed_ ||= new WeakSet(), T = this.T, used = new Set(this.goal.items.map(z => z[0])), l = []
    for (let k = p.genes.length - 1; k >= 0; k--) { const x = p.genes[k]; if (x.k === 'do' && x.u[0] === 'have' && !used.has(x.u[1]) && !M.has(x) && !T.items[x.u[1]].startsWith('cleared:') && p.snap[k + 1][0] - p.snap[k][0] > 5) l.push(k); for (const i of p.uses[k] || []) used.add(i) }
    for (const k of l) {
      if (Date.now() > end) break; const x = p.genes[k], a = this.act(x.a), s0 = p.snap[k][1].xp, s1 = p.snap[k + 1][1].xp, of = a.kind === 'combat' ? T.styles[a.style].gain.map(z => z[0]) : [a.skill], s = of.find(z => s1[z] > s0[z] + 1); M.add(x); if (s === undefined || p.snap.slice(k + 1).some((z, n) => n && z[1].items[x.u[1]] < p.snap[k + n][1].items[x.u[1]] - 1e-6)) continue
      const q = this.clone(p); q.genes[k] = { ...x, u: ['xp', s, s1[s]] }; let ok = false; try { this.simulate(q, k, p.T + 1); ok = q.T <= p.T + 0.5 } catch (e) { if (!(e instanceof Short)) throw e } if (ok) p = q
    }
    return p
  }
  /* A plan as the player sees it, before it is shown:"""),
 ("p = this.pieces(p, Math.min(0.2 * secs, left())); this.twins_ = S.twins;", "p = this.pieces(p, Math.min(0.2 * secs, left())); p = this.purpose(p, Math.min(0.15 * secs, left())); this.twins_ = S.twins;"),
])

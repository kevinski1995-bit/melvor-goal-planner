#!/usr/bin/env python3
"""p87v (Denkfehler 92): a fight for experience that ran out of food near its end was given up as a whole for another one that needs none (99 h of easy Slayer tasks instead of 35 h with the Furious Horned Elite, for the food of its last 1.8 h). What the food lasts for stays now, and only the rest is done in another way."""
import sys
J = sys.argv[1]
def sub(f, l):
    p = J + '/' + f; s = open(p).read()
    for a, b in l: assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    open(p, 'w').write(s)
sub('planner.js', [
 ("if (a.kind === 'combat' && x < 1e17) e.diet = x; throw e", "if (a.kind === 'combat' && x < 1e17) { e.diet = x; e.upto = u[0] === 'xp' ? st.xp[u[1]] : u[0] === 'have' ? st.items[u[1]] : undefined } throw e"),
 ("  /* Block k is a fight for experience whose food takes longer to gather than what is left of the fight: another fight for the same that is clearly cheaper with its food counted in, or null */",
  "  /* The part of fight x that its food lasted for (z: what it lacks, st: the state it started in). null: that is less than a quarter of it */\n  fedpart(st, x, z) {\n    const u = x.u, of = u[0] === 'xp' ? st.xp : u[0] === 'have' ? st.items : null; if (!of || x.h || !(z.upto > of[u[1]])) return null; const S = of[u[1]], w = u[2] - S, f = (z.upto - S) / w; return f > 0.25 && f < 1 ? { ...x, u: [u[0], u[1], S + 0.985 * f * w, ...u.slice(3)] } : null\n  }\n  /* Block k is a fight for experience whose food takes longer to gather than what is left of the fight: another fight for the same that is clearly cheaper with its food counted in, as a list of blocks (what the food lasts for stays), or null */"),
 ("t = this.now(st, what, amt), w = u[2] - st.xp[u[1]]; if (!(t > 3600 && t > 0.6 * rest && w > 0)) return null", "t = this.now(st, what, amt), y0 = this.fedpart(st, x, z), w = u[2] - (y0 ? y0.u[2] : st.xp[u[1]]); if (!(t > 3600 && t > 0.6 * rest && w > 0)) return null"),
 ("if (!best) return null; F.set(id, (F.get(id) || 0) + 1); return this.do(best, u, x)", "if (!best) return null; F.set(id, (F.get(id) || 0) + 1); const y = this.do(best, u, x); return y0 ? [y0, y] : [y]"),
 ("const y = this.famine(pl, k, st, z, what, amt); if (y) { g[k] = y; return k } }", "const y = this.famine(pl, k, st, z, what, amt); if (y) { g.splice(k, 1, ...y); return k } }"),
 ("if (this.alt_) { if (!old) this.alt_.set(id, new Set([x.a + '|' + (x.c || 0), y.a + '|' + (y.c || 0)])); else old.add(y.a + '|' + (y.c || 0)) } g.splice(k, 1, y); return k } }", "if (this.alt_) { if (!old) this.alt_.set(id, new Set([x.a + '|' + (x.c || 0), y.a + '|' + (y.c || 0)])); else old.add(y.a + '|' + (y.c || 0)) } const y0 = z.diet > 0 ? this.fedpart(st, x, z) : null; g.splice(k, 1, ...y0 ? [y0, y] : [y]); return k } }"),
])
print('p87v ok')

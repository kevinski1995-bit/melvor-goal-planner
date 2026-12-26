# p52q: a fight whose food takes longer to gather than the fight itself: another fight for the same experience, its food counted in (`famine`)
import sys
p = sys.argv[1] + '/planner.js'; s = open(p).read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
r("""x = this.left(st, a, r, u, sec); throw new Short(k, 'item', i, Math.max(1, hp(Math.max(60, x < 1e17 ? Math.min(x, HORIZON) : 600)) / heal(i) * 1.02))""",
  """x = this.left(st, a, r, u, sec), e = new Short(k, 'item', i, Math.max(1, hp(Math.max(60, x < 1e17 ? Math.min(x, HORIZON) : 600)) / heal(i) * 1.02)); if (a.kind === 'combat' && x < 1e17) e.diet = x; throw e""")
r("""  /* seconds it takes to gather the food for q hitpoints (a meal heals no more than ch) */""", """  /* Block k is a fight for experience whose food takes longer to gather than what is left of the fight: another fight for the same that is clearly cheaper with its food counted in, or null */
  famine(pl, k, st, z, what, amt) {
    const x = pl.genes[k], u = x.u; if (u[0] !== 'xp' || !this.cs.includes(u[1]) || x.h) return null; const rest = Math.min(z.diet, HORIZON), t = this.now(st, what, amt), w = u[2] - st.xp[u[1]]; if (!(t > 3600 && t > 0.6 * rest && w > 0)) return null
    const F = pl.fed_ ||= new Map(), id = u.join(); if (F.get(id) > 2) return null; const lv = this.levels(st), eq = this.worn(st), l = this.ready(st, this.src(st, 'xp', u[1])).filter(y => y[0].kind === 'combat' && !y[0].event && y[0].dung === undefined && !(y[0].key === x.a && (y[3] || 0) === (x.c || 0)) && y[2].every(q => this.has(st, q))).sort((a, b) => a[1] - b[1]).slice(0, 6)
    let best = null, low = 0.8 * z.diet / w * (1 + t / rest); for (const y of l) { const r = this.fight(st, y[0], lv, eq, undefined, this.finite, y[3] || 0); if (typeof r === 'string') continue; const v = this.xpr(y[0], r, u[1]); if (!(v > 0)) continue; const T = Math.min(w / v, HORIZON), s = (1 + r.pp * this.cb + this.fodder(st, r.need * T, r.stats ? r.stats.ch : r.ch) / T) / v; if (s < low) { low = s; best = y } }
    if (!best) return null; F.set(id, (F.get(id) || 0) + 1); return this.do(best, u, x)
  }
  /* seconds it takes to gather the food for q hitpoints (a meal heals no more than ch) */""")
r("""      case 'item': {
        if (g[k] && g[k].k === 'do' && g[k].a !== 'AGI' && amt * this.unit(what) > 1200) amt = this.really(st, pl.snap[k][0], g[k], what, amt)
""", """      case 'item': {
        if (z.diet > 1800 && g[k] && g[k].k === 'do') { const y = this.famine(pl, k, st, z, what, amt); if (y) { g[k] = y; return k } }
        if (g[k] && g[k].k === 'do' && g[k].a !== 'AGI' && amt * this.unit(what) > 1200) amt = this.really(st, pl.snap[k][0], g[k], what, amt)
""")
open(p, 'w').write(s)

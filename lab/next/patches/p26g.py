# p26g.py <js dir with p26f>: recast: the ways that the old plan itself went to the same thing count, too (fights with all they use up)
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("const y = this.recast(pl, k, st); if (y) { g[k] = y; return k } }", "const y = this.recast(pl, k, st, what, amt); if (y) { g[k] = y; return k } }")
sub("  recast(pl, k, st) {", "  recast(pl, k, st, what, amt) {")
sub("const own = this.tier(st, x.a); if (own.kind === 'combat') return null; let best = null, low = 0.7 * cost(own, x.c || 0) - 300;", "const own = this.tier(st, x.a); let best = null, low = 0.7 * (own.kind === 'combat' ? this.fairly(pl, st, what, amt) : cost(own, x.c || 0)) - 300;")
sub("if (s < low) { low = s; best = z } } if (!best) return null\n", """if (s < low) { low = s; best = z } }
    let how = null; for (let n = 0; n < N && B.snap[n][0] < t0 + 3600; n++) { const z = B.genes[n], u = z.k === 'do' ? z.u[0] === 'sec' ? z.u.slice(3) : z.u : 0; if (!u || u[0] !== kind || u[1] !== to || z.h || z.a === 'AGI' || z.a === x.a && (z.c || 0) === (x.c || 0)) continue; const [ta, a] = B.snap[n], [tb, b] = B.snap[n + 1], y = kind === 'have' ? b.items[to] - a.items[to] : b.xp[to] - a.xp[to]; if (!(tb - ta > 60 && y > 0) || this.tier(st, z.a).kind !== 'combat') continue
      const f = w / y; let s = f * (tb - ta + Math.max(0, a.gp - b.gp) * wage); for (const i of B.uses[n] || []) { const m = f * (a.items[i] - b.items[i]) - Math.max(0, st.items[i] - (held.get(i) || 0)); if (m > 0) s += this.fairly(pl, st, i, m) } if (s < low) { low = s; how = z } }      // (fights: their rates are known from the old plan)
    if (how) best = [{ key: how.a }, 0, 0, how.c || 0]; if (!best) return null
""")
sub("low.toFixed(0)); return this.do(best, x.u, x)", "low.toFixed(0)); return how ? { ...how, u: x.u } : this.do(best, x.u, x)")
open(D+'/planner.js','w').write(s)

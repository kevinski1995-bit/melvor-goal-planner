# p36g: Summoning experience from tablets that are used up: which action, with which pair, was settled with the levels and prices of the start (Shark at Fishing 73, for a step that begins with Fishing 90). Now also worked out from what can be done where the step begins, like money (earners)
import sys
d = sys.argv[1]; s = open(f'{d}/planner.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("    M.set(key, O); return O\n  }\n  bundles(i)", """    // Summoning experience at st: tablets used up by the actions of other skills, and tablets made for it. What an action earns pays for its tablets. Worked out when it is asked for
    O.tabs = () => { if (O.tabs_) return O.tabs_; const SM = this.SUM, by = new Map(); this.prices(st); for (const q of this.keys) { const a = this.tier(st, q); if (a.kind === 'combat' || !ok(a)) continue; const own = a.skill === SM; if (!own && !(a.combos && a.combos.length > 1)) continue; (own ? [{ tabs: [1], cons: [], reqs: [] }] : a.combos).forEach((z, c) => {
      if (!z.tabs.length || z.pot || z.cons.length || !z.reqs.every(y => this.has(st, y))) return; const r = this.rec(st, a, c, NOGEAR), x = r ? this.xpr(a, r, SM) : 0; if (!(x > 0)) return; let f = this.value(r), w = 1; if (r.hurt > 0) { if (r.die) return; if (r.need > 0) { w += r.need * meal[0]; f -= r.need * meal[1] } } for (const n of r.hurt > 0 ? r.uses : r.neg) { const y = need(r.it[n]); w -= r.iq[n] * y[0]; f += r.iq[n] * y[1] }
      const p = Math.max(0.05, w - f * cg) / x; if (!(p < 1e9)) return; if (!by.has(a.skill)) by.set(a.skill, []); const l = by.get(a.skill), i = l.findIndex(y => y[0] === a); if (i >= 0) { if (p < l[i][1]) l[i] = [a, p, [], c] } else l.push([a, p, [], c]) }) }
      O.tabs_ = []; for (const l of by.values()) O.tabs_.push(...l.sort((x, y) => x[1] - y[1]).slice(0, 3)); return O.tabs_ }
    M.set(key, O); return O
  }
  bundles(i)""")
rep("const o = t === 'gp' ? S.gp.concat(l, this.earners(st)) : (S[t].get(w) || []).concat(l);", "const o = t === 'gp' ? S.gp.concat(l, this.earners(st)) : (S[t].get(w) || []).concat(l, t === 'xp' && w === this.SUM ? this.earners(st).tabs() : NONE_);")
open(f'{d}/planner.js', 'w').write(s); print('ok')

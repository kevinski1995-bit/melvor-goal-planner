#!/usr/bin/env python3
"""p61e.py <js folder> (js61d -> js61e): potions of a higher tier by chance. A Herblore Potion (tier I from level 71 on) gives now and then a random tier of whatever potion is brewed (randomHerblorePotionChance, js/herblore.js: 1 to 4 % of the actions,
each tier as often), so a Potion IV takes 5 to 13 minutes then and not mastery 90 (90 h). The planner only knew the way by mastery: Hinder Potion IV 111 h, now about 20 h"""
import sys
J=sys.argv[1]
def edit(f,l):
    p=f'{J}/{f}'; s=open(p).read()
    for a,b,*n in l:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:110]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('planner.js',[
 (".find(b => b.out.some(o => o[0] === u[1])); if (b) for (const q of b.reqs) if (q[0] === 1 && !this.has(st, q)) throw new Short(k, 'mxp', q[1], q[2]) }",
  ".find(b => b.out.some(o => o[0] === u[1])); if (b && !this.strays(a, ci, u[1])) for (const q of b.reqs) if (q[0] === 1 && !this.has(st, q)) throw new Short(k, 'mxp', q[1], q[2]) }"),
 ("  src(st, t, w) { const S = this.src_, l = this.sources(this.live(st), t, w); if (t === 'item' && this.brew(st, w) >= 0) return l; const o = t === 'gp'",
  """  /* A Herblore Potion makes a random tier of the potion that is brewed come up now and then (one to four actions in a hundred, each tier as often), whatever its mastery. Does variant c of a do that for item i? */
  strays(a, c, i) { return !!(c && a.tiers && a.tiers.includes(i) && this.lucks(a).some(z => z[0] === c)) }
  lucks(a) { return a.lucks_ ||= a.tiers ? a.combos.map((v, c) => [c, v.pot ? v.pot[0] : -1, v]).filter(z => (z[2].mods || []).some(m => m[0] === 'randomHerblorePotionChance') && !z[2].tabs.length && !z[2].cons.length && !z[2].use.length) : NONE_ }
  /* the ways to a potion of a higher tier than the mastery gives, by chance: [action, seconds for one, requirements (with what it takes to brew the Herblore Potion that is not there yet), variant] */
  stray(st, i) {
    this.brew(st, i); const z = this.brews.get(i); if (!z || z[1] < 1) return NONE_; const a = this.tier(st, z[0]), L = this.lucks(a); if (!L.length || a.out[0][0] === i || a.tiers.indexOf(a.out[0][0]) > z[1]) return NONE_; const l = [], cg = this.cg
    for (const [c, p, v] of L) {
      const r = this.rec(st, a, c, NOGEAR), q = r ? this.item(r, i) : 0; if (!(q > 0)) continue; let w = 1; for (const n of r.neg) { const j = r.it[n], u = this.unit(j), m = this.mat[j] ? this.mat[j] * cg : BIG; w -= r.iq[n] * Math.min(u, m) } if (!(w < 1e12)) continue
      const b = p >= 0 && st.items[p] < 1 ? this.T.acts.find(b => b.skill === a.skill && b.out.some(o => o[0] === p)) : null; if (p === i) continue; l.push([a, w / q, [...a.reqs, ...v.reqs, ...b ? b.reqs : NONE_], c])
    } return l
  }
  src(st, t, w) { const S = this.src_, l = this.sources(this.live(st), t, w); if (t === 'item' && this.brew(st, w) >= 0) return l; const o = t === 'gp'"""),
 (": NONE_); o.of = [t, w]; return o }\n  /* The ways to GP at st",
  ": NONE_, t === 'item' && this.brews.has(w) ? this.stray(st, w) : NONE_); o.of = [t, w]; return o }\n  /* The ways to GP at st"),
])
print('p61e ok')

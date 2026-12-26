# p41a: a block for money takes nothing of the old stock either where the game has only a finite use for a thing (66 Antique Vases of a thief turned into GP by Item Alchemy, although a task of the township asks for them)
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("  seen(st) { const s = this.copy(st); this.hide(s);","""  /* inputs of a block of which the game has only a finite use: a block for money takes those that were brought for money, and what is more than anything can still use */
  limited(g) { if (!g || g.k !== 'do' || g.a === 'AGI') return NONE_; const M = this.limited_ ||= new Map(); let l = M.get(g.a); if (!l) { l = []; for (const n of this.T.tiers[g.a] || []) for (const z of this.T.acts[n].inp || []) if (this.enough[z[0]] < Infinity && !l.includes(z[0])) l.push(z[0]); M.set(g.a, l) } return l }
  seen(st, g = null) { const s = this.copy(st); this.hide(s, false, g);""")
r("  hide(s, end = false) {","  hide(s, end = false, g = null) {")
r("o[i] = q; s.items[i] -= q } return o }      // a ring","o[i] = q; s.items[i] -= q } for (const i of this.limited(g)) { const h = s.items[i], q = h - Math.min(h, Math.max(s.free[i], h - this.enough[i])); if (q > 1e-9) { o[i] += q; s.items[i] -= q } } return o }      // a ring")
r("const o = this.hide(st, g.k === 'do' && g.u[0] === 'goal'); try","const o = this.hide(st, g.k === 'do' && g.u[0] === 'goal', g); try")
r("g = pl.genes[e.k], own_ = this.apart(g), st = own_ ? this.seen(s0) : s0","g = pl.genes[e.k], own_ = this.apart(g), st = own_ ? this.seen(s0, g) : s0")
r("st = own ? this.seen(pl.snap[k][1]) : pl.snap[k][1]","st = own ? this.seen(pl.snap[k][1], g[k]) : pl.snap[k][1]")
r("(own ? this.seen(pl.snap[p][1]) : pl.snap[p][1]).items[i]","(own ? this.seen(pl.snap[p][1], g[k]) : pl.snap[p][1]).items[i]")
open(f,'w').write(s)

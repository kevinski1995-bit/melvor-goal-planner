#!/usr/bin/env python3
"""p55e.py <js dir>: (1) a step for GP may eat what food there is in stock (nine shrimp were caught and cooked with 3985 sharks in the bank); (2) `useless` also drops food nobody needs because there is other food; (3) `pieces`: 1.03 capes are two
capes in the game: whole pieces of what takes a minute or more each"""
import sys
d = sys.argv[1].rstrip('/')
def patch(f, l):
    s = open(f).read()
    for a, b in l:
        c = s.count(a); assert c == 1, (f, c, a[:90]); s = s.replace(a, b)
    open(f, 'w').write(s)
patch(d + '/planner.js', [
 ("if (A[i & 63] > 0 && this.enough[i] === Infinity && !(end && this.gItem[i])) {", "if (A[i & 63] > 0 && this.enough[i] === Infinity && !(end && this.gItem[i]) && !(eats && eats.has(i))) {"),
 ("  hide(s, end = false, g = null) { const o = new Float64Array(this.nI),", "  hide(s, end = false, g = null) { const eats = g && this.mayeat(g), o = new Float64Array(this.nI),"),
 ("  seen(st, g = null) {", """  /* food in stock that a thief may eat, also when the step is for GP: it is there to be eaten, and it is not sold. Not what the step itself makes or uses */
  mayeat(g) { if (g.k !== 'do' || g.a === 'AGI') return null; const M = this.mayeat_ ||= new Map(); let l = M.get(g.a); if (l === undefined) { const A = this.T.tiers[g.a].map(n => this.T.acts[n]); l = A.some(a => a.kind === 'combat') || !A.some(a => a.hit) ? null : new Set(this.T.food.map(z => z[0])); if (l) for (const a of A) for (const [i] of [...a.out || [], ...a.inp || []]) l.delete(i); M.set(g.a, l) } return l }
  seen(st, g = null) {"""),
])
patch(d + '/search.js', [
 ("      // crumbs: a few seconds for the rest of something", """      // food that nobody needs, because there is enough of another: the fish and its cooking at once
      const F = this.fares_ ||= (() => { const c = new Set(this.T.food.map(z => z[0])), r = new Set(c); for (const k of this.keys) for (const n of this.T.tiers[k]) { const a = this.T.acts[n]; if (a.kind !== 'combat' && (a.out || []).some(o => c.has(o[0]))) for (const [i] of a.inp || []) r.add(i) } return r })()
      const eat = p.genes.map((x, k) => [x, k]).filter(([x, k]) => x.k === 'do' && x.u[0] === 'have' && F.has(x.u[1]) && !M.has(x) && !this.goal.items.some(z => z[0] === x.u[1]) && p.snap[k + 1][0] - p.snap[k][0] < 1800); if (eat.length && Date.now() < end && !without(eat.map(z => z[0]), 0)) {
        const G = []; for (const [x, k] of eat) { const l = G[G.length - 1]; if (l && k - l.to < 3) { l.push(x); l.to = k } else { const n = [x]; n.to = k; G.push(n) } } for (const l of G) { if (Date.now() > end) break; if (!without(l, 0)) for (const x of l) M.add(x) }
      }
      // crumbs: a few seconds for the rest of something"""),
 ("""    } return p
  }
  /* what can only be had with item b""", """    }
    // 1.03 capes are two capes in the game: the whole number below, for what takes a minute or more a piece
    for (let k = 0; k < p.genes.length && Date.now() < end; k++) {
      const x = p.genes[k]; if (x.k !== 'do' || x.u[0] !== 'have' || M.has(x)) continue; const n = Math.floor(x.u[2] + 1e-3), got = p.snap[k + 1][1].items[x.u[1]] - p.snap[k][1].items[x.u[1]], D = p.snap[k + 1][0] - p.snap[k][0]; if (n < 1 || x.u[2] - n < 2e-3 || !(got > 1e-6) || D / got < 60) continue; M.add(x)
      const q = this.clone(p); q.genes[k] = { ...x, u: [x.u[0], x.u[1], n, ...x.u.slice(3)] }; let ok = false; try { this.simulate(q, k, p.T + 1); ok = q.T <= p.T + 0.5 } catch (e) { if (!(e instanceof Short)) throw e } if (ok) p = q
    }
    return p
  }
  /* what can only be had with item b"""),
])

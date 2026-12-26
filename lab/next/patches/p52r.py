#!/usr/bin/env python3
# p52r: a purchase of material that is short of GP
#   - other blocks come before the one that uses the material: moved behind them as before, but the blocks for money among them now earn the price on top (their target is what is owned AFTER the purchase)
#   - one of these blocks gathers the very same material: the purchase stays where it is (else that block had to gather all of it)
#   - only a little is missing (a running plan whose GP are a bit below what was expected): buy what there is money for, the rest asks for itself where it is used
import sys
p = sys.argv[1] + '/planner.js'; s = open(p).read()
a = "if (g.slice(k + 1, j).some(z => z.k === 'do')) { g.splice(j, 0, x); g.splice(k, 1); return true }      // (other blocks come first: there is time until then)"
assert s.count(a) == 1
b = """const mid = g.slice(k + 1, j).filter(z => z.k === 'do' && z.a !== 'AGI'); if (g.slice(k + 1, j).some(z => z.k === 'do')) {      // (other blocks come first: there is time until then)
      const [, p0, q1, , l] = this.shop.get(x.i), miss = x.n - st.items[x.i], c = l.reduce((s, [j, z]) => s + (this.mat[j] || 0) * z, p0) * miss / q1, f = this.funds(st), digs = mid.some(z => z.u[0] === 'have' && z.u[1] === x.i), pays = mid.some(z => z.u[0] === 'gp')
      if (miss > 20 && (digs || pays) && f > 0.6 * c && f < c) { const n = Math.floor(st.items[x.i] + 0.985 * miss * f / c); if (n > st.items[x.i] + 1) { g[k] = { ...x, n }; return true } }      // a little is missing: the rest asks for itself where it is used
      if (digs) return false; if (pays && miss > 0) for (let z = k + 1; z < j; z++) if (g[z].k === 'do' && g[z].a !== 'AGI' && g[z].u[0] === 'gp') g[z] = { ...g[z], u: ['gp', g[z].u[1], g[z].u[2] + c] }      // what a block for money ends with is meant after this purchase
      g.splice(j, 0, x); g.splice(k, 1); return true }"""
s = s.replace(a, b); open(p, 'w').write(s); print('ok')

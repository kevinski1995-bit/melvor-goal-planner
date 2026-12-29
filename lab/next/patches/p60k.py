#!/usr/bin/env python3
"""p60k.py <js dir>: Mining with Gem Gloves (every action brings a gem) is a source for gems. Until now gems only came from fishing, fights and chests in the eyes of the planner: a Ruby 205 s, with the gloves about 17 s. Everything that is made of gems (tablets of the Devil, jewellery) was far too dear"""
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""rare: 0 }, 0, c, q]) }
    }""","""rare: 0 }, 0, c, [[T.coal, q]]]) }
      for (const [b, c, g, n] of this.bygems(l)) {      // (the gloves: by the action, with the price of a whole pair by the share)
        const rq = b.reqs.filter(q => !this.has(st, q)); if (rq.length) continue; const r = this.at(this.ctx(s2, b, c, []), s2), w = -this.item(r, g), L = T.gems.map(([i]) => [i, this.item(r, i)]).filter(z => z[1] > 0); if (!(w > 0) || !L.length) continue
        const pay = w * this.glovePrice(st, g) / n; R.push([b, rq, { n: 0, it: [], iq: [], neg: [], fd: -1, xp: 0, xp2: [], marks: [], mxp: 0, pool: 0, gp: -pay, rare: 0, hurt: 0 }, 0, c, L.map(([i, q]) => [i, q, g, w / q])]) }
    }""")
rep("""if (z.a5) { less(T.coal, (1 + inp) * (1 + (ul + ma) / 3600) / z.q5); continue }""","""if (z.a5) { const w = (1 + inp) * (1 + (ul + ma) / 3600); for (const y of z.q5) less(y[0], w / y[1]); continue }""")
rep("""if (a5) { push(S.item, T.coal, [a, w / q5, rq, a5]); continue }""","""if (a5) { for (const y of q5) push(S.item, y[0], y.length > 2 ? [a, w / y[1], rq, a5, 0, [y[2], y[3]]] : [a, w / y[1], rq, a5]); continue }""")
rep("""  /* cooking with the synergy of Mole and Pig: every meal that fails gives coal""","""  /* mining with the gloves that bring a gem with every action: [action, variant, gloves, charges of a pair] of a tier list. All single ores give the same gems */
  bygems(l) { const m = this.gems_ ||= new Map(); let o = m.get(l); if (!o) { o = []; for (const n of l) { const a = this.T.acts[n], c = this.T.gems && a.kind === 'mining' && !a.key.includes('&') && a.combos ? a.combos.findIndex(c => !c.pot && !c.tabs.length && !c.cons.length && c.use.length === 1 && this.glove.has(c.use[0]) && this.T.items[c.use[0]].endsWith(':Gem_Gloves')) : -1; if (c > 0) o.push([a, c, a.combos[c].use[0], this.glove.get(a.combos[c].use[0])[2]]) } m.set(l, o) } return o }
  /* gloves are bought by the pair: what n of an item cost more than by the share (less when there are charges left), in seconds. z: a source with [gloves, charges for one] */
  paired(st, z, n) { if (!z[5]) return 0; const [g, w] = z[5], G = this.glove.get(g), c = this.glovePrice(st, g) * (this.cg_ ?? this.cg), need = n * w; return (Math.max(0, Math.ceil((need - st.items[g]) / G[2] - 1e-9)) - need / G[2]) * c }
  /* cooking with the synergy of Mole and Pig: every meal that fails gives coal""")
# whole pairs
rep("""long = of && of[0] === 'item' ? z => z[1] * this.finds(z[0], of[1], amt) : z => z[1] * amt; if (this.sway""","""long = of && of[0] === 'item' ? z => z[1] * this.finds(z[0], of[1], amt) + this.paired(st, z, amt) : z => z[1] * amt; if (this.sway""")
i=s.index("  roughly(st, i, n) {"); j=s.index("\n",i); L=s[i:j]
a="t = Math.min(t, z[1] * this.finds(z[0], i, n) + this.ulock(st, z[2]))"
assert L.count(a)==1; s=s[:i]+L.replace(a,"t = Math.min(t, z[1] * this.finds(z[0], i, n) + this.paired(st, z, n) + this.ulock(st, z[2]))")+s[j:]
i=s.index("  now(st, i, n, B = null, free = null) {"); j=s.index("\n",i); L=s[i:j]
assert L.count(a)==1; s=s[:i]+L.replace(a,"t = Math.min(t, z[1] * this.finds(z[0], i, n) + this.paired(st, z, n) + this.ulock(st, z[2]))")+s[j:]
open(f,'w').write(s); print('p60k ok')

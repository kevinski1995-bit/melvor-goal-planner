#!/usr/bin/env python3
"""p89s.py <js folder>: 137: bones and food come in the same packs, and the coins for them at the price of this place of the plan"""
import sys
D=sys.argv[1]; p=D+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""  /* seconds for n pieces of item i now; a changed plan also knows what they took in the plan it was made from */""","""  /* seconds for one of n Slayer Coins now, from the best fight for them, less the training that it saves */
  bounty(pl, st, n) {
    const m = Math.round(Math.log2(Math.max(1, n))); let c = this.bounty_; if (!c || c.st !== st || c.g !== pl.genes || c.k !== pl.snap.length) c = this.bounty_ = { st, g: pl.genes, k: pl.snap.length, m: new Map() }; let v = c.m.get(m); if (v !== undefined) return v
    v = Infinity; for (const z of this.schooled(pl, pl.snap.length - 1, st, this.src(st, 'item', this.T.coins), 2 ** m)) if (z[1] < v && z[2].every(q => this.has(st, q))) v = z[1]; c.m.set(m, v); return v
  }
  /* The packs for Slayer Coins hold bones and meals. A fight with prayers whose points come from them gets its food along with the bones (15 h of Beef Pies for a fight that had crabs for a month from its packs). For block k that still costs hp hitpoints:
     [the pack, how many of them, food -> pieces that come along], null: it needs no points, or they are had faster in another way */
  inpack(pl, k, st, hp) {
    const x = pl.genes[k]; if (!this.told_(pl) || x.k !== 'do' || x.a === 'AGI') return null; const a = this.act(x.a); if (a.kind !== 'combat' || !this.vars[x.c || 0].pr.length) return null; const T = this.T
    const r = this.fight(st, a, undefined, undefined, undefined, this.finite, x.c || 0); if (typeof r === 'string' || !(r.pp > 0) || !(r.need > 0)) return null
    const all = hp / r.need * r.pp; let own = st.items[T.pp]; for (const [i, h] of T.bonepts) if (i !== T.pp) own += st.items[i] * h; const pts = 1.02 * (all - own); if (!(pts > 0.3 * all)) return null
    let best = null, pack = null; for (const [i, h] of T.bonepts) { if (!(this.unit(i) < 1e16)) continue; const n = Math.max(1, pts / h), c = this.fairly(pl, st, i, n); if (!best || c < best[0]) best = [c, i, n] } if (!best) return null
    for (const [p, y] of this.bundles(best[1])) { const z = this.shop.get(p); if (!z || !z[3].every(q => this.has(st, q))) continue; const n = Math.ceil(best[2] / y), c = this.asprice(st, p, n, pl); if (!pack || c < pack[0]) pack = [c, p, n] } if (!pack || !(pack[0] <= 1.05 * best[0] + 60)) return null
    const food = new Map(); for (const [j, y] of this.packs.get(pack[1])) if (this.foodHeal[j] > 0) food.set(j, pack[2] * y); return food.size ? [pack[1], pack[2], food] : null
  }
  /* seconds for n pieces of item i now; a changed plan also knows what they took in the plan it was made from */""")
r("""return q > 1e-9 ? q * Math.min(this.unit(j), this.costof(B, j), this.bargain(st, j, g, B)) : 0 }, g = this.gpnow(pl)""","""return q > 1e-9 ? q * Math.min(this.unit(j), this.costof(B, j), this.bargain(st, j, g, B), j === this.T.coins ? this.bounty(pl, st, q) : Infinity) : 0 }, g = this.gpnow(pl)""")
r("""  asprice(st, i, n = 1) { return this.recipe(st, i, n, (j, q) => { const w = Math.max(0, q - st.items[j]), u = this.unit(j); return""","""  asprice(st, i, n = 1, pl = null) { return this.recipe(st, i, n, (j, q) => { const w = Math.max(0, q - st.items[j]); let u = this.unit(j); if (w > 0 && pl && j === this.T.coins && !this.fresh_ && this.told_(pl)) u = Math.min(u, this.bounty(pl, st, w)); return""")
r("""const c = bn.map(([p, x]) => [this.asprice(st, p, Math.ceil(amt / x)), p, Math.ceil(amt / x)]); if (a)""","""const c = bn.map(([p, x]) => [this.asprice(st, p, Math.ceil(amt / x), pl), p, Math.ceil(amt / x)]); if (a)""")
r("""        if (this.glove.has(i)) return ins([{ k: 'glove', i }]); let l = this.src(st, 'item', i);""","""        if (this.glove.has(i)) return ins([{ k: 'glove', i }]); if (this.packs.has(i) && this.shop.has(i)) { const y = { k: 'item', i, n: Math.ceil(have + amt - 1e-6) }; this.asked_.add(y); return ins([y]) } let l = this.src(st, 'item', i);""")      # (a pack that is asked for by its name, larder)
# the meal of a fight
r("""const old = B && B.snap[n][1].items; let best = null, own = null
    for (const [i] of T.food) {""","""const old = B && B.snap[n][1].items, gift = e.hp > 3000 ? this.inpack(pl, e.k, st, e.hp) : null; let best = null, own = null
    for (const [i] of T.food) {""")
r("""      for (const [c, x, a] of l) { const z = [c / x / h, i, x, a]; if""","""      const came = gift ? Math.min(1, (gift[2].get(i) || 0) * h / e.hp) : 0; for (const [c, x, a] of l) { const z = [c * (1 - came) / x / h, i, x, a, came]; if""")
r("""if (own && (g.fed === 2 || own[0] * e.hp <= 1.1 * best[0] * e.hp + 120)) best = own;""","""if (own && (g.fed === 2 || own[0] * e.hp <= 1.1 * best[0] * e.hp + (Math.max(0, st.items[best[1]]) * Math.min(this.foodHeal[best[1]], e.cap) > 0.5 * e.hp ? 0 : 120))) best = own;""")      # (meals that are there already come before any that have to be bought)
r("""      e.what = i; e.amt = x; pl.genes[e.k] = { ...g, fed: 1 }; if (!a) return false;""","""      e.what = i; e.amt = x; pl.genes[e.k] = { ...g, fed: 1 }; if (!a && best[4] > 0.3) { e.what = gift[0]; e.amt = gift[1] } if (!a) return false;""")
open(p,'w').write(s)

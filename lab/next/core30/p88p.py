import sys
d=sys.argv[1]; f=d+'/planner.js'; s=open(f).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# 112: a way that is hit needs food, and where none lies there, it has to be gathered: 18M GP from the Knight took 10 hours, and his 10'000 Trout another 20
sub("  /* seconds it takes to gather the food for q hitpoints (a meal heals no more than ch) */\n","""  /* seconds to gather the food that a way with the rates r eats in t seconds: what lies there feeds it first, but not what later blocks eat (held) */
  victuals(st, r, t, held) {
    const ch = r.stats ? r.stats.ch : r.ch; let q = r.need * t; for (const [i, h] of this.T.food) { const n = st.items[i] - (held.get(i) || 0); if (n > 0.5) q -= n * Math.min(h, ch) } return q > 0 ? this.fodder(st, q, ch) : 0
  }
  /* seconds it takes to gather the food for q hitpoints (a meal heals no more than ch) */
""")
a="(this.mat[i] || this.shop.has(i) && !this.shop.get(i)[4].length ? 0 : FEE) } } else c = 9 * t"
sub(a,"(this.mat[i] || this.shop.has(i) && !this.shop.get(i)[4].length ? 0 : FEE) } if (r.need > 0 && (z[0].kind === 'combat' || !(r.fi >= 0)) && c + wait < best) c += this.victuals(st, r, t, held ||= this.heldby(pl, pl.snap.length - 1, -2)) } else c = 9 * t")
open(f,'w').write(s)

import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
# several steps for GP in a row with the same action are one step, although each sells what it has made
r("x.act !== b.act || !d || b.sells.length || plain(x) !== plain(b)) return false","x.act !== b.act || !d || b.sells.length && !(x.money && b.money && c.t === 'gp' && d.t === 'gp' && d.qty >= c.qty) || plain(x) !== plain(b)) return false")
r("cond: d }); if (b.pool) x.pool = true","cond: d, sells: sum(x.sells, b.sells) }); if (b.pool) x.pool = true")
# the last step names the goal, not another find of the same action that is there by then as well
r("      if (x || m) { const y","      const w = u[0] === 'have' && !G.items.some(z => z[0] === u[1]) && G.items.find(z => s0.items[z[0]] < z[1] - 1e-3 && s1.items[z[0]] >= z[1] - 1e-3)\n      if (w) b.cond = { t: 'item', item: I(w[0]), qty: Math.ceil(w[1] - 1e-3) }; else if (x || m) { const y")
r("    if (P.apart(g) && b.cond.t === 'item'","    if (P.apart(g) && b.cond.t === 'item' && b.cond.item === I(u[1])")
# gear that only a find of this very step brings, also for other skills than combat
r("b.gear = [...new Set(l.map(z => z[0]).concat(c.use).map(I))];","b.gear = [...new Set(l.map(z => z[0]).concat(c.use).map(I))]; b.late = l.map(z => z[0]).filter(i => !(s0.items[i] >= 0.999)).map(I);")
r("s0.items[i] >= 1)).map(I)      // loot","s0.items[i] >= 0.999)).map(I)      // loot")
open(p,'w').write(s); print('ok')

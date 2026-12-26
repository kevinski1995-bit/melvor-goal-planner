import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
# several steps for GP in a row with the same action are one step, although each sells what it has made
r("x.act !== b.act || !d || b.sells.length || plain(x) !== plain(b)) return false","x.act !== b.act || !d || b.sells.length && !(x.money && b.money && c.t === 'gp' && d.t === 'gp' && d.qty >= c.qty) || plain(x) !== plain(b)) return false")
r("cond: d }); if (b.pool) x.pool = true","cond: d, sells: sum(x.sells, b.sells) }); if (meals) { x.food = [...new Set([...x.food, ...b.food])]; x.ch = Math.max(x.ch || 0, b.ch || 0) || undefined } if (b.pool) x.pool = true")
# the last step names the goal, not another find of the same action that is there by then as well
r("      if (x || m) { const y","      const w = u[0] === 'have' && !G.items.some(z => z[0] === u[1]) && G.items.find(z => s0.items[z[0]] < z[1] - 1e-3 && s1.items[z[0]] >= z[1] - 1e-3)\n      if (w) b.cond = { t: 'item', item: I(w[0]), qty: Math.ceil(w[1] - 1e-3) }; else if (x || m) { const y")
r("    if (P.apart(g) && b.cond.t === 'item'","    if (P.apart(g) && b.cond.t === 'item' && b.cond.item === I(u[1])")
# gear that only a find of this very step brings, also for other skills than combat
r("b.gear = [...new Set(l.map(z => z[0]).concat(c.use).map(I))];","b.gear = [...new Set(l.map(z => z[0]).concat(c.use).map(I))]; b.late = l.map(z => z[0]).filter(i => !(s0.items[i] >= 0.999)).map(I);")
r("s0.items[i] >= 1)).map(I)      // loot","s0.items[i] >= 0.999)).map(I)      // loot")
# gear counts from the start only if it is there as a whole and the level to wear it is reached
r("    const steps = [], u = g.u, st = P.copy(s0)","    const wearable = i => s0.items[i] >= 0.999 && !T.eq.some(e => e.i === i && e.reqs.some(([z, q]) => P.level(s0.xp[z] + 1e-3) < q))\n    const steps = [], u = g.u, st = P.copy(s0)")
r("b.late = l.map(z => z[0]).filter(i => !(s0.items[i] >= 0.999)).map(I);","b.late = l.map(z => z[0]).filter(i => !wearable(i)).map(I);")
r("b.late = r.worn.filter(i => !(s0.items[i] >= 0.999)).map(I)","b.late = r.worn.filter(i => !wearable(i)).map(I)")
# other food is no reason for a step of its own, nor is a short rest of the same item
r("const c = x && x.cond, d = b.cond; if (!c","const c = x && x.cond, d = b.cond, rest = c && d && c.t === 'item' && d.t === 'item' && c.item === d.item && x.k === 'do' && x.kind !== 'combat' && x.skill === b.skill && !b.sells.length && !(b.inp && b.inp.length) && b.product === d.item && d.qty >= c.qty && b.dt < 60 && b.dt < 0.1 * x.dt, meals = x && b.kind === 'combat' && !b.dungeon && !b.tasks && !b.meal && !x.meal\n  if (rest) { Object.assign(x, { g1: b.g1, dt: x.dt + b.dt, n: x.n + b.n, xp: x.xp + b.xp, xp1: b.xp1, cond: d }); return true }\n  const look = z => meals ? plain({ ...z, food: undefined, ch: undefined }) : plain(z); if (!c")
r("|| plain(x) !== plain(b)) return false","|| look(x) !== look(b)) return false")
# once more over the finished list: what stood between two equal steps can be gone by then
r("Math.max(b.cond.qty, out[n].each.find(z => z[0] === b.cond.item)[1]) })\n  return out\n","Math.max(b.cond.qty, out[n].each.find(z => z[0] === b.cond.item)[1]) })\n  return out.reduce((l, b) => (alike(l[l.length - 1], b) || l.push(b), l), [])\n")
open(p,'w').write(s); print('ok')

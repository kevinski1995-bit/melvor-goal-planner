# p67c.py <js folder> (after p67b): what the shop makes of GP and materials that it sells itself (Dragonhides: GP and Leather) is bought by the way as well, like Leather. Before, Crafting 90 was forty purchases of a few hides each, and Blue Dhide was never thought of
import sys
d=sys.argv[1]
def patch(n,l):
    f=d+'/'+n; s=open(f).read()
    for a,b in l:
        assert s.count(a)==1,(n,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
patch('core.js',[("    this.sellable = []; for (let i = 0; i < nI; i++) if (T.sell[i] > 0) this.sellable.push(i)",
"""    if (!T.chained) { T.chained = []; const m = new Map(T.mat), used = new Set(); for (const a of T.acts) for (const q of a.inp || []) used.add(q[0]); for (const z of T.shop) if (used.has(z[0]) && !m.has(z[0]) && !z[3].length && z[4].length && z[4].every(q => m.get(q[0]) < 1e9)) { T.mat.push([z[0], (z[1] + z[4].reduce((s, q) => s + q[1] * m.get(q[0]), 0)) / z[2]]); T.chained.push(z[0]) } } this.byway = new Set(T.chained.filter(i => !(goal?.items || []).some(q => q[0] === i)))      // Dragonhides: GP and Leather, both from the shop. byway: a step that only buys them (older plans) does nothing any more, unless they are the goal
    this.sellable = []; for (let i = 0; i < nI; i++) if (T.sell[i] > 0) this.sellable.push(i)""")])
patch('planner.js',[("    if (g.k === 'item') {                                   // shop purchase or item upgrade, until n pieces are there\n","    if (g.k === 'item') {                                   // shop purchase or item upgrade, until n pieces are there\n      if (this.byway.has(g.i)) return      // bought where it is used\n")])
print('ok')

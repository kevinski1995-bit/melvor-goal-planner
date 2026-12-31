# p84y (31.12.): Denkfehler 56: a running plan counted on a crossbow that is found by chance; without it the fight with Sapphire Bolts was not possible, and the whole fight went, with the Slayer XP that it brought on the side: two other fights for Ranged and Slayer took 9 h more ('all skills 70', 36.6 h left: 44.9 h). Such a fight now goes on with as much of its variant as is possible (without the ammunition or equipment that was asked for, the consumable, the familiars, the potion, the prayers), and only one that is not possible at all goes. The same when ammunition that was asked for runs out in the middle of a block that goes on without what has run out
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
s = rd('planner.js')
r("  barren(pl, k) { const g = pl.genes, x = g[k]; if (!x) return false; if (x.b)", """  /* the variant of the fight x with as much of it as is possible at st: without one thing (what is worn for it, consumable, familiars, potion, prayers, ..), or without several. -1: not even then, or nothing to leave out, or what it is for (l: the ways to that, src) comes in less than two thirds of the time somewhere else */
  makedo(st, x, l = null) {
    const a = x.k === 'do' && x.a !== 'AGI' ? this.act(x.a) : null, u = x.u; if (!a || a.kind !== 'combat' || a.event || !(x.c > 0)) return -1; const v = this.vars[x.c], top = l && l.length ? Math.min(...l.filter(z => z[1] > 0 && z[2].every(q => this.has(st, q))).map(z => z[1])) : Infinity
    const can = c => { const r = this.fight(st, a, undefined, undefined, undefined, null, c); if (typeof r === 'string') return false; const w = u[0] === 'xp' ? this.xpr(a, r, u[1]) : u[0] === 'have' ? this.item(r, u[1]) : 0; return !(top < Infinity) || w > 0 && 1 / w < 1.5 * top }
    const L = [['wear', []], ['con', -1], ['fam', []], ['pot', -1], ['aur', -1], ['cur', -1], ['pr', []], ['spl', -1]].filter(([n, o]) => Array.isArray(o) ? v[n].length : v[n] !== o); for (const [n, o] of L) { const c = this.vary(v, { [n]: o }); if (can(c)) return c }
    const o = {}; for (const [n, y] of L) { o[n] = y; const c = this.vary(v, o); if (can(c)) return c } return -1
  }
  barren(pl, k) { const g = pl.genes, x = g[k]; if (!x) return false; if (x.b)""")
r("if (this.fresh_ && x.k === 'do' && u[0] === 'sec') { g.splice(k, 1); return k } return null } const cur = x.k === 'do' ? this.act(x.a) : null\n", "if (this.fresh_ && x.k === 'do' && u[0] === 'sec') { g.splice(k, 1); return k } return null } const cur = x.k === 'do' ? this.act(x.a) : null; if (z.lost && !(z.sec > 60)) { const c = this.makedo(s2 || st, x, l); if (c >= 0) { g[k] = { ...x, c }; return k } }\n")
r("this.vary(v, { fam: v.fam.filter(f => this.T.cfam[f].i !== i) }) : vi }", "this.vary(v, { fam: v.fam.filter(f => this.T.cfam[f].i !== i) }) : v.wear.includes(i) ? this.vary(v, { wear: v.wear.filter(w => w !== i) }) : vi }")
wr('planner.js', s)

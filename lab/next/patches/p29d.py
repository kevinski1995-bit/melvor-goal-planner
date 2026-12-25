# p29d.py <js dir>: what a new block lacks right before a new block for money (its own tablets, say) is only that: the block for money behind it fills up to an amount of its own. And money for the tablets of a block for money comes from a way that needs none
import sys
d = sys.argv[1] + '/'; f = d + 'planner.js'; s = open(f).read()
a = "let k = z.k, bill = 0; while (k < g.length && !at.has(g[k])) { if (money"
assert s.count(a) == 1
s = s.replace(a, "let k = z.k, bill = 0; while (k < g.length && !at.has(g[k])) { if (k > z.k && g[k].k === 'do' && (money ? g[k].u[0] === 'gp' : g[k].u[0] === 'have' && g[k].u[1] === i)) { z.amt += bill; return } if (money")
a = "        if (pl.from && !this.fresh_) l = this.thanks(pl, k, st, l, amt - this.funds(st));"
assert s.count(a) == 1
s = s.replace(a, "        if (this.close && x.k === 'do' && this.apart(x)) { const f = l.filter(y => this.light(y) && y[2].every(q => this.has(st, q))); if (f.length) l = f }      // (tablets for a block that works for money: their price is not earned with tablets)\n" + a)
open(f, 'w').write(s)

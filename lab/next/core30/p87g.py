import sys
D=sys.argv[1]
p=D+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# What was worked out for the blocks of a plan (where each one stands, what it eats, its last uses) stayed when the plan was changed in place and played again: losses were weighed with the wrong ones. And bides asked a fight for what it makes ("Cannot read properties of undefined")
r("""  become(pl, q) { for (const k of ['at', 'last_', 'at_', 'eats_', 'cost_', 'fought_', 'moves_', 'goods_', 'over_', 'worded']) pl[k] = undefined; return Object.assign(pl, q) }""",
"""  become(pl, q) { for (const k of ['at_', 'cost_', 'goods_', 'over_', 'worded']) pl[k] = undefined; return Object.assign(this.unlearn(pl), q) }""")
r("""  simulate(pl, from = 0, limit = Infinity) {
    if (INTAB) airing()
""","""  /* What was worked out for the blocks of plan pl goes: they change */
  unlearn(pl) { pl.at = pl.last_ = pl.eats_ = pl.meals_ = pl.lows_ = pl.fought_ = pl.moves_ = pl.funds = pl.dues = undefined; return pl }
  simulate(pl, from = 0, limit = Infinity) {
    if (INTAB) airing()
    this.unlearn(pl)
""")
r("""gonem_: undefined, over_: undefined,""","""gonem_: undefined, bided_: undefined, over_: undefined,""",2)
r("""tab = this.act(y.a), once = B.bided_ ||= new Set(); if (tab.out[0]?.[0] !== y.u[1]""","""tab = this.act(y.a), once = pl.bided_ ||= new Set(); if (!tab.out || tab.out[0]?.[0] !== y.u[1]""")
r("""if (b === undefined || z.a === 'AGI') return null; const a = this.act(z.a), s = B.snap[b][1],""","""if (b === undefined || b >= B.genes.length || z.a === 'AGI') return null; const a = this.act(z.a), s = B.snap[b][1],""")
open(p,'w').write(s)
p=D+'/search.js'; s=open(p).read()
r("""  unslot(p) { const on = p.genes.map(x => x.k !== 'slots');""","""  unslot(p) { this.unlearn(p); const on = p.genes.map(x => x.k !== 'slots');""")
open(p,'w').write(s)

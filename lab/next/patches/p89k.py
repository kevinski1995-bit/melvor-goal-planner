# p89k.py (memory, 125): the list of moves that vend keeps for a plan was stored on the plan itself, and its closures hold the whole search object. A plan that is no longer needed but still named somewhere (a dead variable of the worker's long function) so kept the search object of before a new start took over, about 200 MB. The list now belongs to the search object
import sys
J = sys.argv[1].rstrip('/') + '/'
def rep(f, a, b, n=1):
    s = open(J + f).read(); assert s.count(a) == n, (f, s.count(a), a[:80]); open(J + f, 'w').write(s.replace(a, b))
rep('search.js', "let L = p.moves_ ||= all(p)", "const kept = this.vending_ ||= new WeakMap(); let L = kept.get(p); if (!L) kept.set(p, L = all(p))")
rep('search.js', "L = p.moves_ = all(p)", "kept.set(p, L = all(p))")
rep('planner.js', "pl.fought_ = pl.moves_ = pl.funds", "pl.fought_ = pl.funds")
rep('planner.js', "pl.purses_ = pl.wants_ = undefined; return pl }", "pl.purses_ = pl.wants_ = undefined; if (this.vending_) this.vending_.delete(pl); return pl }")
s = open(J + 'planner.js').read(); assert s.count(' moves_: undefined,') == 2; open(J + 'planner.js', 'w').write(s.replace(' moves_: undefined,', ''))
import glob
assert not any('moves_' in open(f).read().replace('removes_', '') for f in glob.glob(J + '*.js')), 'moves_ left'
print('ok')

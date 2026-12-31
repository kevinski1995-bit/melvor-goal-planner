#!/usr/bin/env python3
"""p86f.py <js folder>: Denkfehler 67. A plan of a running game is made over and a late fight lacks 82'000 Trout. The long fight that brings them stood far before it, with a dungeon in between that had just used up its share: `eaten` said that
this one would eat whatever is added before it, so a new fight for food was put right before the need, 42 h instead of 28 h for the longer one. Now the block in between is played with plenty of it: if it takes hardly more, it does not
stand in the way (sated)."""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("over = []; for (let p = k - 1; p >= (this.floor || 0) && !(g[p].k === 'anew' && g[p].i === i) && !(p < k - 1 && this.eaten(pl, p + 1, i)); p--)",
 "over = []; for (let p = k - 1; p >= (this.floor || 0) && !(g[p].k === 'anew' && g[p].i === i) && !(p < k - 1 && this.eaten(pl, p + 1, i) && !(this.fresh_ && pl.from && this.sated(pl, p + 1, i, amt))); p--)"),
("  eaten(pl, q, i) {",
"""  /* block q has eaten up item i: it would hardly take more of it, measured by the n pieces that a block behind it lacks, if there were plenty */
  sated(pl, q, i, n) {
    if (!(n * Math.min(BIG, this.unit(i)) > 3600)) return false; const [t, a] = pl.snap[q], s = this.copy(a), B = 1e11, pre = this.pre_; s.items[i] += B; this.pre_ = null; try { this.play(s, t, { ...pl.genes[q] }, 0, Infinity, null) } catch (e) { if (!(e instanceof Short)) throw e; return false } finally { this.pre_ = pre }
    return B - s.items[i] < 0.1 * n
  }
  eaten(pl, q, i) {"""),
])
print('p86f ok')

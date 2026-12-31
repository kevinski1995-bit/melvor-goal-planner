#!/usr/bin/env python3
"""p86h.py <js folder>: small steps for money. "MARAUDER until 26'839 GP" (43 s), "Iridan until Astrology 20", "MARAUDER until 35'435 GP" (1 min), "Ameria until 30", "MARAUDER until 38'068 GP" (20 s) ..: one step before the purchase does the
same. `lazy` (a small step goes when a later one does its work, else it moves right before what needs it) left out the steps for money. herd: the same over the whole plan, before it is shown"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('search.js',[
("['have', 'xp', 'mxp'].includes(x.u[0]) && !asked(x)","['have', 'xp', 'mxp', 'gp'].includes(x.u[0]) && !asked(x)"),
("  lazy(p, secs = 5, hours = 48, small = 1800) {\n",
"""  /* The small steps of the whole plan once more, before it is shown: lazy with a memory of its own (what did not go is not tried again) */
  herd(p, secs = 1, small = 900) {
    if (!(p.snap.length > p.genes.length)) return p; const was = [this.lazes, this.waited], S = this.herded_ ||= new WeakSet(); this.lazes = S; try { return this.lazy(p, secs, 1e9, small) } finally { this.herds_ = this.waited; [this.lazes, this.waited] = was }
  }
  lazy(p, secs = 5, hours = 48, small = 1800) {
"""),
])
sub('core.js',[("this.booty_ = this.hear_ = ","this.herded_ = this.herds_ = this.booty_ = this.hear_ = ")])
print('p86h ok')

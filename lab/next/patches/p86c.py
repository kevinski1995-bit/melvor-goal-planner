#!/usr/bin/env python3
"""p86c.py <js folder>: Denkfehler 67. A plan of a running game is made over and lacks a lot of something that a step before makes anyway (82'000 Trout from the Raging Horned Elite): whether that step gets longer or a new one stands right in front
of the need was decided with the fixed price of the item for the later place, which knows the levels and the gear of the best time. The new step took 42 h instead of 28 h for the longer one. Now no source counts as quicker than it really is
at that moment (atlast)."""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("&& this.now(st, i, amt) < Math.max(3600, FAR * this.there(pl, p, i, amt)) ?","&& (this.fresh_ && pl.from ? this.atlast(st, i, amt) : this.now(st, i, amt)) < Math.max(3600, FAR * this.there(pl, p, i, amt)) ?"),
("  there(pl, p, i, n) {","""  /* now(), but no action that brings the item counts as quicker than it is with the levels and the gear of that moment */
  atlast(st, i, n) {
    const t = this.now(st, i, n); if (!(t > 3600) || !(t < BIG)) return t; const l = this.src(st, 'item', i).map(z => [z[1] * this.finds(z[0], i, n) + this.paired(st, z, n) + this.ulock(st, z[2]), z]).sort((a, b) => a[0] - b[0]); if (!l.length || t < 0.999 * l[0][0]) return t
    let b = Infinity; for (const [c, z] of l.slice(0, 4)) { if (c >= b) break; const a = z[0]; if (a.kind === 'course' || !z[2].every(q => this.has(st, q))) { b = Math.min(b, c); continue }
      const r = a.kind === 'combat' ? this.fight(st, a, undefined, undefined, undefined, null, z[3] || 0) : this.rec(st, a, z[3] || 0, NOGEAR), q = r && typeof r !== 'string' ? this.item(r, i) : 0; b = Math.min(b, q > 0 ? Math.max(c, n / q) : c) }
    return b
  }
  there(pl, p, i, n) {"""),
])
print('p86c ok')

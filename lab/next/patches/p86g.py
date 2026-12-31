#!/usr/bin/env python3
"""p86g.py <js folder>: Denkfehler 68. "5x Impending Darkness" in a plan of a running game was lost after the first victory: that brings a Shield of Magic Power, the search for the gear took it, and with the one-handed weapon beside it the
fight was lost, though it had just been won without. The plan then put the same step again and again and there was no new plan at all. What the event itself brings is left out when the fight is lost with it."""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('core.js',[
("this.hear_ = this.finals = this.series_ = ","this.booty_ = this.hear_ = this.finals = this.series_ = "),
("  round(st, a, lvA, eq, ek, free, c) {\n",
"""  round(st, a, lvA, eq, ek, free, c) {
    const r = this.round_(st, a, lvA, eq, ek, free, c); if (r !== 'no' || c) return r; const L = this.booty_ ||= new Set(this.T.event.loot.map(z => z[0])), l = eq.filter(n => !L.has(this.T.eq[n].i)); return l.length === eq.length ? r : this.round_(st, a, lvA, l, l.join(','), free, c)      // (won before without what it brings)
  }
  round_(st, a, lvA, eq, ek, free, c) {
"""),
])
print('p86g ok')

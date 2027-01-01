#!/usr/bin/env python3
"""p88w.py <js folder>: Denkfehler 117: what a fight uses up besides (a Prayer Scroll, a potion, a familiar, bones for prayers) was made at any price in one case of five, and always when it took less than half as long as the fight. 28'459 Prayer Scrolls = 55 h of theft for 0.0 h that they save in a fight of 19 h. Now a fight goes without it wherever that costs less than a quarter of what the thing takes (from 1 h on)"""
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
a="if (t > 0.5 * rest && this.rng.next() < 0.8) { const z = new Short(k, 'bare'); z.sec = sec; z.rest = long; z.c = this.vary(this.vars[vi], o); if (z.c !== vi && !(loss(z.c) > t)) throw z } }"
assert s.count(a)==1, s.count(a)
b="const some = t > 0.5 * rest && this.rng.next() < 0.8; if (some || t > 3600) { const z = new Short(k, 'bare'); z.sec = sec; z.rest = long; z.c = this.vary(this.vars[vi], o); const y = z.c !== vi ? loss(z.c) : 1e18; if (y <= t && (some || y < 0.25 * t)) throw z } }"
s=s.replace(a,b); open(p,'w').write(s); print('p88w ok')

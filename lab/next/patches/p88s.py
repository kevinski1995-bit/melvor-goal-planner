#!/usr/bin/env python3
"""p88s.py <dir>: Denkfehler 114: experience that is missing at the end of a mended plan may come out of what lies there anyway (fromstock). Whether that is quicker was decided by the prices of the start: 10 h of Iron Bars with tablets instead of 1.7 h of Raw Whale. Now by what each way really takes at this place (justly)"""
import sys
D=sys.argv[1]; f=D+'/planner.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("const b = this.fromstock(s2, s, y - x0); if (!b) break;","const b = this.fromstock(s2, s, y - x0, this.told_(pl) ? this.justly(pl, s2, this.ready(s2, this.src(s2, 'xp', s)).filter(z => !z[2].some(q => at(q) > x0 + 1e-6)), y - x0, (a, r) => this.xpr(a, r, s), ['xp', s, y]) : null); if (!b) break;")
rep("  fromstock(st, s, dx) {\n    const l = this.ready(st, this.src(st, 'xp', s));","  fromstock(st, s, dx, ways = null) {      // ways: the sources with what they really take here (justly)\n    const l = ways || this.ready(st, this.src(st, 'xp', s));")
open(f,'w').write(s)

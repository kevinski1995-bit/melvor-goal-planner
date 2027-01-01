#!/usr/bin/env python3
"""p86x.py <js folder>: income beside the plan (Township): T.income = [[second from now, GP per hour], ..], ascending, each holds until the next one starts. Every step brings that much more GP while it runs. Without T.income nothing changes"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('core.js',[
("this.hour_ = this.past = this.sows_ = undefined","this.hour_ = this.past = this.tax = this.sows_ = undefined"),
("this.past = 0; this.farm = T.farm ? this.fields(T.farm) : null\n","this.past = 0; this.farm = T.farm ? this.fields(T.farm) : null; this.tax = Array.isArray(T.income) && T.income.some(z => z[1] > 0) ? T.income.filter(z => z[0] >= 0 && z[1] >= 0).map(z => [z[0], z[1] / 3600]).sort((a, b) => a[0] - b[0]) : null      // (tax: GP that come in beside the plan, from Township: [[second from now, GP per second], ..], each until the next one starts)\n"),
])
sub('planner.js',[
("      let gpr = r.gp, empty = -1, skin = null;","      let gpr = r.gp, empty = -1, skin = null; if (this.tax !== null) { const l = this.tax, h = t + this.past; let z = l.length - 1; while (z >= 0 && l[z][0] > h + 1e-3) z--; if (z >= 0) gpr += l[z][1]; if (z + 1 < l.length && dt > l[z + 1][0] - h) dt = l[z + 1][0] - h }"),
("    if (this.farm !== null) { this.past = pl.snap[0][1].hr || 0; this.sprout(pl.snap[0][1], this.past) } for (let k = from;","    if (this.farm !== null) { this.past = pl.snap[0][1].hr || 0; this.sprout(pl.snap[0][1], this.past) } else if (this.tax !== null) this.past = pl.snap[0][1].hr || 0; for (let k = from;"),
("if (this.farm !== null) { st.hr = t2 + this.past; this.sprout(st, st.hr, s0, t + this.past) } this.shared_(st, s0) }","if (this.farm !== null) { st.hr = t2 + this.past; this.sprout(st, st.hr, s0, t + this.past) } else if (this.tax !== null) st.hr = t2 + this.past; this.shared_(st, s0) }"),
])
print('p86x ok')

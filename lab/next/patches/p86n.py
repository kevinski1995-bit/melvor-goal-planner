#!/usr/bin/env python3
"""p86n.py <js folder>: Denkfehler 71: where a herb is missing after a change, what the blocks behind that place count on is made up for at once (makeup), but only the bank was looked at: 390 herbs that stood ripe on the plots by then, and those that would be ripe during the step, were counted as missing, and
500 instead of 50 herbs were stolen (3 hours)"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("now = v(s); let left = 0, w      // dear:","now = v(s); let left = 0, w, by = j      // dear:"),
("|| [...U[m]].includes(i)) left += d; if (-left > need) need = -left } }\n    z.amt =","|| [...U[m]].includes(i)) left += d; if (-left > need) { need = -left; by = m } }\n      if (this.farm !== null && !own && this.leaf[i] && need > now) now = Math.max(now, this.plotted(s, i, pl.snap[Math.min(z.k, pl.snap.length - 1)][0] + B.snap[by + 1][0] - B.snap[j][0])) }      // (herbs: with what the plots bring until those blocks are over)\n    z.amt ="),
])
print('p86n ok')

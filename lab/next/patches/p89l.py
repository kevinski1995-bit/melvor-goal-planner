#!/usr/bin/env python3
"""p89l.py <js folder>: (Denkfehler 132) a search move puts tablets into a long step to see whether they pay (bold), and the repair took them out again at once: what costs more than two hours is replaced by another way to the same result, here the same step without tablets. Whether they pay is what the move wants to know"""
import sys
D=sys.argv[1]; p=D+'/planner.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("          if (t > 7200) { const id = i + '|' + u[0] + '|' + u[1], old = this.alt_?.get(id)","          if (t > 7200 && !(this.bold && this.tabOf.includes(i))) { const id = i + '|' + u[0] + '|' + u[1], old = this.alt_?.get(id)")
r("const x = g[k], y = this.recast(pl, k, st, what, amt); if (y) {","const x = g[k], y = this.bold && this.tabOf.includes(what) ? null : this.recast(pl, k, st, what, amt); if (y) {")
open(p,'w').write(s); print('p89l ok')

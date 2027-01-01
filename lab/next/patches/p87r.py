#!/usr/bin/env python3
"""p87r.py <js/>: a step that may go on without its potion, prayers or familiar (flag `e`) was given up as lost ("no") when they ran out and the fight is not won without them (Into the Mist for the Shockwave: the prayer points were gone after 690 s). What was missing first is asked for then, for steps that end with a thing."""
import sys
J=sys.argv[1]
def rep(f,a,b,n=1):
    s=open(J+'/'+f).read(); assert s.count(a)==n,(f,s.count(a),a[:90]); open(J+'/'+f,'w').write(s.replace(a,b))
rep('planner.js',"{ const c = this.without(st, ci, r); if (c !== ci) { ci = c; continue } } if (typeof r === 'string') try { this.lack(st, a, r, k, u, sec, ci) }",
"{ const c = this.without(st, ci, r); if (c !== ci) { lacked ||= [r, ci]; ci = c; continue } } if (typeof r === 'string') try { if (r === 'no' && lacked && u[0] === 'have') this.lack(st, a, lacked[0], k, u, sec, lacked[1]); this.lack(st, a, r, k, u, sec, ci) }")
rep('planner.js',"ci = g.c || 0, chg = false, lastR = null; const give","ci = g.c || 0, chg = false, lastR = null, lacked = null; const give")
print('p87r ok')

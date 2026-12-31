#!/usr/bin/env python3
"""p71e.py <core folder>: (after p71d) in long plans the prices of a moment do for others within 15 % of the experience (5 % where many hours are at stake) instead of 8 % (3 %): 104 instead of 181 sets worked out in 40 s, a third more repairs"""
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("  quote(st = this.start_, far = 3, near = 0.08) {\n","  quote(st = this.start_, far = 3, near = 0.08) {\n    if (this.shelf_ > 12) { far = Math.max(far, 5); near = Math.max(near, near < 0.05 ? 0.05 : 0.15) }\n")
open(f,'w').write(s); print('p71e',f)

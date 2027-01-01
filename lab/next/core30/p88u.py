#!/usr/bin/env python3
"""p88u.py <dir>: Denkfehler 116: two corrections of the same price. `justly` says what a way really takes at this place of a changed plan (its materials by what they cost there). For everything over an hour `scale` then took the price of the start for the materials out of it again, as it has to do where the price of the start is in: 6 h of Iron Bars with Salamander tablets looked like 1.6 h. What justly has worked out stays"""
import sys
D=sys.argv[1]; f=D+'/planner.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("if (c + wait < best) best = c + wait; o.push([z[0], c / (l.of && l.of[0] === 'item' ? this.finds(z[0], l.of[1], y) : y), z[2], z[3]])","if (c + wait < best) best = c + wait; const val = [z[0], c / (l.of && l.of[0] === 'item' ? this.finds(z[0], l.of[1], y) : y), z[2], z[3]]; val.just = true; o.push(val)      // (just: scale leaves it as it is)")
rep("if (m > 3600) for (const z of c) if (z[0] < 8 * m) z[0] =","if (m > 3600) for (const z of c) if (z[0] < 8 * m && !z[1].just) z[0] =")
open(f,'w').write(s)

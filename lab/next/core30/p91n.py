#!/usr/bin/env python3
"""p91n.py <js folder>: 167, the reserve of food for dungeons evens out over many runs: hooks in core.js (key of the fights, factor 1) and planner.js (the meal of a new fight); the worker's template (pmc236) says how much"""
import sys
J=sys.argv[1]
def patch(f,l):
    p=f'{J}/{f}'; s=open(p).read()
    for a,b,n in l: assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('core.js',[
 ("k = `${a.key}|${swap}|${lvA.join()}|","k = `${a.key}${this.evenkey(a)}|${swap}|${lvA.join()}|",1),
 ("this.rough ? '' : `${a.key}|${swap}|${lvA.join()}|","this.rough ? '' : `${a.key}${this.evenkey(a)}|${swap}|${lvA.join()}|",1),
 ("  /* what follows the state in the rates of a fight: pets by the level of the skill,","  /* Food for a dungeon with a reserve (the worker's `delve`): over many runs of it luck evens out (167), so the rates of a fight are kept under the share that holds for the step, and a meal is worked out with it (n: runs) */\n  evenkey(a) { return '' }\n  evenout(a, n) { return 1 }\n  /* what follows the state in the rates of a fight: pets by the level of the skill,",1)])
patch('planner.js',[("D = l > 0 && l < 1e17 ? r.need * l * 1.05 : 0, u = x.u, cap =","D = l > 0 && l < 1e17 ? r.need * this.evenout(a, l * r.aps) * l * 1.05 : 0, u = x.u, cap =",1)])
print('ok')

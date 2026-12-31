#!/usr/bin/env python3
"""p71c.py <core folder>: (after p71b) the combat state is told by the pieces that would be worn in a typical fight of every style, as live() does it, not by everything that lies in the bank (clothes for skills made most states different)"""
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("W = this.shelf_ > 12 ? this.wars(lvA, eq) : null","W = this.shelf_ > 12 ? this.wars(st, eq) : null")
r("for these combat levels (in steps) and this gear: in a long plan","for these combat levels (in steps) and the gear that would be worn: in a long plan")
r("wars(lvA, eq) { const M = this.wars_ ||= new Map(), k = lvA.map(l => l < 10 || l > 98 ? l : l - l % 4).join() + '|' + (eq.k ?? eq.join()); let o","wars(st, eq) { const M = this.wars_ ||= new Map(), lv = this.levels(st).map(l => l < 10 || l > 98 ? l : l - l % 5 + (l < 60 && l % 5 > 2 ? 3 : 0)); let k = lv.join(); for (const sid of ['Slash', 'Rapid', 'Magic', 'Block']) if (this.T.styles[sid]) { const r = this.fight(st, this.typical(sid, lv), lv, eq, eq.k, () => true); k += '|' + (typeof r === 'string' ? r : r.worn.join()) } let o")
open(f,'w').write(s); print('p71c',f)

#!/usr/bin/env python3
"""p71b.py <core folder>: long plans work out the fights of estimate() once per combat state (levels in steps of four, the gear that is there), not for every set of prices. In kko's plan of 28 goals there are nine such states in 369 steps, and the 600 fights took 40 of the 100 ms of every estimate"""
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("eq = this.worn(st), R = []; this.age_ = this.age(st)\n","eq = this.worn(st), R = [], W = this.shelf_ > 12 ? this.wars(lvA, eq) : null; this.age_ = this.age(st)\n")
r("if (a.kind === 'combat') { if (rq.length) continue; const r = this.fight(st, a, lvA, eq, undefined, () => true); if (typeof r !== 'string')","if (a.kind === 'combat') { if (rq.length) continue; let r = W ? W.get(key) : undefined; if (r === undefined) { r = this.fight(st, a, lvA, eq, undefined, () => true); if (W) W.set(key, r) } if (typeof r !== 'string')")
r("  /* mining with the gloves that bring a gem with every action:","""  /* the fights of estimate() by tier list, for these combat levels (in steps) and this gear: in a long plan most moments have them in common, and bonuses of other kinds change them only a little */
  wars(lvA, eq) { const M = this.wars_ ||= new Map(), k = lvA.map(l => l < 10 || l > 98 ? l : l - l % 4).join() + '|' + (eq.k ?? eq.join()); let o = M.get(k); if (o) M.delete(k); else o = new Map(); M.set(k, o); if (M.size > 24) M.delete(M.keys().next().value); return o }
  /* mining with the gloves that bring a gem with every action:""")
open(f,'w').write(s)
f=sys.argv[1]+'/core.js'; s=open(f).read()
r("this.tariffs_ = this.shelf_ = this.tariffs2_ =","this.tariffs_ = this.shelf_ = this.wars_ = this.tariffs2_ =")
open(f,'w').write(s); print('p71b',f)

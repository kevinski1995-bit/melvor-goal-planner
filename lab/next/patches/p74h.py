#!/usr/bin/env python3
"""p74h.py <core folder>: (after p74f) Denkfehler 12: the price of money in estimate() came from plain actions, without gear, tablets or potions: 420k GP an hour where Raw Whale with Octopus and Pig brings 1.2M (2.2 to 2.8 times too dear), so
everything bought with money looked too dear: shards for tablets, tools, slots. Now the best way that can really be done at that moment counts (earners)"""
import sys
P=sys.argv[1]; f=P+'/planner.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
k="this.levels(st).map(l => l < 8 ? l : 8 + (l >> 2)).join() + '|' + st.own.join('') + '|' + Array.from(st.marks, m => m < 1 ? 0 : m < 16 ? 1 : m < 46 ? 2 : m < 91 ? 3 : 4).join('')"
r("M = (this.earn_ ||= new Map()), key = "+k+"; let O = M.get(key);","M = (this.earn_ ||= new Map()), key = this.earnkey(st); let O = M.get(key);")
i=s.index("  estimate(st = this.start_) {\n")
s=s[:i]+"  earnkey(st) { return "+k+""" }
  /* seconds for one GP by the best way that can be done at st, with its gear, tablets and potions; now: worked out if it is not known yet for about these levels. 0: unknown */
  gainful(st, now) { if (!now && !(this.earn_ && this.earn_.has(this.earnkey(st)))) return 0; let b = BIG; for (const z of this.earners(st)) if (z[1] > 0 && z[1] < b) b = z[1]; return b < 1e12 ? b : 0 }
"""+s[i:]
r("  estimate(st = this.start_) {\n","  estimate(st = this.start_) {\n    const pay = this.gainful(st, false)\n")
r("cm = new Float64Array(this.nF).fill(BIG); let cg = BIG, cf = BIG;","cm = new Float64Array(this.nF).fill(BIG); let cg = pay || BIG, cf = BIG;")
r("    this.live_ = new Map(); this.finite = i => this.ci[i] < 1e15;","    if (!pay && this.gainful(st, true) < 0.95 * this.cg && this.gainful(st, false)) return this.estimate(st)      // (once more with the price of money that was just found)\n    this.live_ = new Map(); this.finite = i => this.ci[i] < 1e15;")
open(f,'w').write(s); print('p74h',P)

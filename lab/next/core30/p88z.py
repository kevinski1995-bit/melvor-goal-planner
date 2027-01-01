#!/usr/bin/env python3
"""p88z.py <js folder>: Denkfehler 120: the order of the Slayer tasks (rank) is worked out with levels rounded down, so that it is found again more often. By then the equipment holds only the best pieces for the real levels (narrow): at Ranged 50 and 51 only the bow that needs 50, and at the rounded 48 no weapon at all was left. No monster could be fought, and the task counted as impossible although the same bow beats 21 of 23 monsters. The plan bought 1'768 Topaz Bolts for Slayer Coins it did not have (5 h). The same for every requirement that is no multiple of 4 (30, 50, 70, ..). Estimates (blur) even kept that answer for every other equipment at about these levels. Now a level is never rounded below what the equipment at hand needs"""
import sys
p=sys.argv[1]+'/core.js'; s=open(p).read()
a="l - l % 10 : l - l % 6 : l - l % 4), acts = this.tierAct[q][a.style], on = "
assert s.count(a)==1,s.count(a)
s=s.replace(a,"l - l % 10 : l - l % 6 : l - l % 4); for (const i of eq) for (const [s, x] of T.eq[i].reqs) { const n = this.cs.indexOf(s); if (n >= 0 && x > lv[n] && x <= lvA[n]) lv[n] = x }\n    const acts = this.tierAct[q][a.style], on = ")
open(p,'w').write(s); print('p88z ok')

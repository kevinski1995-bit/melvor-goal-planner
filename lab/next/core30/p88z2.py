#!/usr/bin/env python3
"""p88z2.py <js folder>: Denkfehler 120: the order of the Slayer tasks (rank) is worked out with levels rounded down, so that it is found again more often. By then the equipment holds only the best pieces for the real levels (narrow): at Ranged 50 and 51 only the bow that needs 50, and at the rounded 48 no weapon at all was left. No monster could be fought, and the task counted as impossible although the same bow beats 21 of 23 monsters. The plan bought 1'768 Topaz Bolts for Slayer Coins it did not have (5 h). Now a list that comes out empty is worked out once more with levels that are never below what the equipment at hand needs (when it is not empty it stays as it was: the stored plans rely on that order), and what stays empty in an estimate is only kept for this equipment"""
import sys
p=sys.argv[1]+'/core.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("const Q = this.fights ||= this.shared(); let l = Q.set.get(key); if (l) return l; l = []; const sl = this.cs.indexOf(this.SLAY); lv[sl] = Math.max(lv[sl], T.slay[q].level)\n    for (const n of open) {",
  "const Q = this.fights ||= this.shared(), none = B ? `${key}|${ek}` : key; let l = Q.set.get(key) || Q.set.get(none); if (l) return l; l = []; const sl = this.cs.indexOf(this.SLAY); lv[sl] = Math.max(lv[sl], T.slay[q].level)\n    const tell = () => { for (const n of open) {")
r("t: 1 / this.item(r, T.slay[q].done), f: r.need || 0 }) } Q.set.set(key, l); return l",
  "t: 1 / this.item(r, T.slay[q].done), f: r.need || 0 }) } }\n    tell(); if (!l.length) { let more = false; for (const i of eq) for (const [s, x] of T.eq[i].reqs) { const n = this.cs.indexOf(s); if (n >= 0 && x > lv[n] && x <= lvA[n]) { lv[n] = x; more = true } } if (more) tell() }\n    Q.set.set(l.length ? key : none, l); return l")
open(p,'w').write(s); print('p88z2 ok')

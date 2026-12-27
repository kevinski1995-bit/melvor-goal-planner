#!/usr/bin/env python3
"""p59i.py <js folder>: planner.js, trainer: the sources of experience are worked out for a character of about this level (steps of five), so a fight could come with a prayer (aura, curse) that only this training brings: a block for Prayer 66 that prays with the
prayer of level 66 was put in again and again ("no plan", own_agi_CaveMaze). Such a fight is now taken with what this character has"""
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
rep("""const [, w, rq] = z; if (rq.some(q => at(q) > x0 + 1e-6)) continue; const t = w * (y - x0) + this.ulock(s2, rq); if (t < 1e15) c.push([t + this.clutter(s2, z, w * (y - x0)), z]) }""",
"""const [, w, rq] = z; if (rq.some(q => at(q) > x0 + 1e-6)) continue; const own = this.fightable(s2, s, z, at, x0); if (!own) continue; const t = w * (y - x0) + this.ulock(s2, rq); if (t < 1e15) c.push([t + this.clutter(s2, z, w * (y - x0)), own]) }""")
rep("""  trainer(st, s, x, pl = null, rest = false) {""",
"""  /* a fight that trains skill s from experience x0 on, with the prayers (aura, curse) that this character has: the sources are worked out for about this level, a prayer of the next level may be among them. null = nothing left that trains it */
  fightable(st, s, z, at, x0) {
    const v = z[0].kind === 'combat' && z[3] ? this.vars[z[3]] : null; if (!v || !v.reqs.some(q => at(q) > x0 + 1e-6)) return z; let c = -1
    if (s === this.PRAY) c = this.pairs(st, this.T.styles[z[0].style].at)[1] || -1; else if (s === this.MAG) c = this.vary(v, { aur: -1, cur: -1 }); return c >= 0 ? [z[0], z[1], z[2], c, ...z.slice(4)] : null
  }
  trainer(st, s, x, pl = null, rest = false) {""")
open(f,'w').write(s)

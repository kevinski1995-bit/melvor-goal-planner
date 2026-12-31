"""p83u (on js83y): fights blow by blow, the rest of it. Passes that only find out something for the last one (how long effects that make harder last, how many turns a fight has, which of two ways to dress is the better one) take the short length, too, and
the parts of an event, of which there are ninety, a quarter of the full length: their errors cancel out (2 % each, 0.2 % for the event)"""
import sys
D=sys.argv[1].rstrip('/')+'/'; p=D+'core.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("this.rough = this.trial = this.eqAt","this.rough = this.trial = this.brief = this.eqAt")
rep("this.trial ? 1.5e4 : this.rough ? 3e4 : 1.2e5)","this.trial ? 1.5e4 : this.rough || this.brief ? 3e4 : 1.2e5)")
rep("const f = this.duel({ ...a, ramp: 0 }, lvA, stats, spell, ml, v, ws, others, flee); if (!f) return null;","const f = this.hint({ ...a, ramp: 0 }, lvA, stats, spell, ml, v, ws, others, flee); if (!f) return null;")
rep("const f = this.duel({ ...a, up: NOUP }, lvA, stats, spell, ml, v, ws, others, flee); return f && this.duel(","const f = this.hint({ ...a, up: NOUP }, lvA, stats, spell, ml, v, ws, others, flee); return f && this.duel(")
rep("  duel(a, lvA, stats, spell, ml = [], v = this.vars[0], ws = null, others = 20, flee = 0) {","""  /* the same, only to find out something for the next pass: fights blow by blow are short ones then */
  hint(...l) { const t = this.trial; this.trial = true; try { return this.duel(...l) } finally { this.trial = t } }
  duel(a, lvA, stats, spell, ml = [], v = this.vars[0], ws = null, others = 20, flee = 0) {""")
# two ways to dress: the short length decides, the choice is played at full length
rep("const ws = arms(worn); ml[0] = wm; const f = D ? this.delve(a, lvA, stats, sp, ml.slice(), v, ws) : this.duel(a, lvA, stats, sp, ml.slice(), v, ws, others); if (f && (!top || f.dmg * f.kps > top[0].dmg * top[0].kps)) top = [f, worn, am]\n    }\n",
"""const ws = arms(worn), full = () => { const m = [wm, om.m, v.m]; return D ? this.delve(a, lvA, stats, sp, m, v, ws) : this.duel(a, lvA, stats, sp, m, v, ws, others) }, was = this.trial; let f; if (tries.length > 1) this.trial = true; try { f = full() } finally { this.trial = was } if (f && (!top || f.dmg * f.kps > top[0].dmg * top[0].kps)) { if (tries.length > 1) way.push([full, worn, am]); top = [f, worn, am] }
    }
    if (way.length) { top = null; while (way.length && !top) { const [g, worn, am] = way.pop(), f = g(); if (f) top = [f, worn, am] } }
""")
rep("let top = null, why = ''\n    const judge = b =>","let top = null, why = ''; const way = []\n    const judge = b =>")
# an event
rep("const b = E.parts[k][1]; for (const [m, q] of T.dung[b.dung].mons) {","const b = E.parts[k][1], brief = this.brief; this.brief = true; try { for (const [m, q] of T.dung[b.dung].mons) {")
rep("else if (!b.pick) return why\n    } if (!L[k].length) return why }","else if (!b.pick) return why\n    } } finally { this.brief = brief } if (!L[k].length) return why }")
open(p,'w').write(s); print('ok core')

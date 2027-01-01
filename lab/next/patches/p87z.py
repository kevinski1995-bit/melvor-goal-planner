#!/usr/bin/env python3
"""p87z (Denkfehler 95, second part): two pieces at once. An outfit that just survives can often take one piece that makes it faster only together with another one that makes up for the danger (the Ragnar helmet with the Silver Diamond Ring and the old boots)."""
import sys
J = sys.argv[1]; p = J + '/arms.js'; s = open(p).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
sub("LOST = K.dread ? K.dread * big / lim :", "BLOW = big / lim; LOST = K.dread ? K.dread * BLOW :")
sub("let KEPT = 1, LIFE = 0, LOST = 0;", "let KEPT = 1, LIFE = 0, LOST = 0, BLOW = 0;")
sub("    more.sort((x, y) => y.v - x.v);", """    const trade = o => {      // one piece that makes it faster but deadly, together with one that makes up for it
      for (let n = 0; n < 4 && o.W.e; n++) {
        this.tell(o.tot, K); if (LOST > 0) return o; const b0 = BLOW, fast = [], safe = []; for (const [s, g] of G.slots) if (!held.has(s) && !(me && me.slot === s) && !(s === 'Shield' && o.W.two)) { const c0 = o.P.get(s), t = c0 ? sub(o.tot, c0.f) : o.tot; for (const y of g) { if (y === c0 || o.pas && o.pas.e === y.e) continue; const q = this.tell(put(TRY, t, y.f), K); if (LOST > 0) { if (q + LOST > o.v + 1e-3) fast.push([q + LOST, s, y, c0]) } else if (BLOW < b0 - 1e-6) safe.push([q, s, y, c0]) } }
        if (!fast.length || !safe.length) return o; fast.sort((x, y) => y[0] - x[0]).splice(6); safe.sort((x, y) => y[0] - x[0]).splice(8); let b = null, v = o.v + 1e-4; for (const [, s, y, c] of fast) { const t = add(c ? sub(o.tot, c.f) : o.tot, y.f); for (const [, s2, y2, c2] of safe) if (s2 !== s) { const w = this.tell(put(TRY, c2 ? minus(REST, t, c2.f) : t, y2.f), K); if (!(LOST > 0) && w > v) { v = w; b = [s, y, s2, y2, add(c2 ? sub(t, c2.f) : t, y2.f)] } } }
        if (!b) return o; const P = new Map(o.P); P.set(b[0], b[1]); P.set(b[2], b[3]); o = { ...o, P, tot: b[4], v }
      } return o
    }
    if (real && K.tank < 4) for (let n = 0; n < more.length; n++) { const t = trade(more[n]); if (t !== more[n]) { if (best === more[n]) best = t; more[n] = t } } if (real) for (const o of more) if (o.v > best.v) best = o
    more.sort((x, y) => y.v - x.v);""")
open(p, 'w').write(s); print('p87z ok')

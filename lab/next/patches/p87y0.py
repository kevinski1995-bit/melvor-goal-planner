#!/usr/bin/env python3
"""p87y (Denkfehler 95): the outfit is put together piece by piece, each time the piece that helps most. Where the fight would be lost at first, that ended with an outfit that loses by a hair although another one with the same weapon wins (new Ragnar boots and helmet instead of the Terran ones: War Axe lost, so a Rune 2H Sword was taken, 30 % slower). Such an outfit is changed for survival first now, and then for speed again."""
import sys
J = sys.argv[1]; p = J + '/arms.js'; s = open(p).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
sub("LOST = big >= lim ? 5 + 3 * big / lim : 0;", "LOST = K.dread ? K.dread * big / lim : big >= lim ? 5 + 3 * big / lim : 0;")
sub("      const o = climb(lock, null, wl, null); if (!o) continue; more.push(o); if (!best || o.v > best.v) best = o\n",
    "      const saved = q => {      // an outfit that loses: the hardest blow counts against the speed, more or less of it, until one survives. The best of those that do\n        if (!q || !real || !q.W.e) return q; this.tell(q.tot, K); if (!(LOST > 0)) return q; let top = null\n        for (const m of [1, 3, 0.4, 300]) { if (m === 300 && top) break; K.dread = m; const y = climb(lock, null, [q.W], q); K.dread = 0; if (!y) continue; this.tell(y.tot, K); if (LOST > 0) continue; const z = climb(lock, null, [q.W], y) || y; if (!top || z.v > top.v) top = z } return top || q\n      }\n      const o0 = climb(lock, null, wl, null), o = saved(o0); if (!o) continue; if (o !== o0) more.push(o0); more.push(o); if (!best || o.v > best.v) best = o\n")
sub("l.slice(0, 3)) { const q = climb(lock, null, [w], o); if (q) {", "l.slice(0, 3)) { const q = saved(climb(lock, null, [w], o)); if (q) {")
open(p, 'w').write(s); print('p87y ok')

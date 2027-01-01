#!/usr/bin/env python3
"""p88f (Denkfehler 101): rings with a special attack of their own (Sandstorm Ring, Ring of Blade Echoes, Ring of Barrage, Ring of Spirit Power). What they are worth is told by the short form only roughly, and a ring that looks a little worse there never came to the fight itself: against Turkul Riders the Sandstorm Ring brings 1.3 % more loot for a third less food than the Gold Emerald Ring, and was not worn. The best outfit is now asked with each of them, too, and with the best other ring where it wears one."""
import sys
J = sys.argv[1]; p = J + '/arms.js'; s = open(p).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
sub("    if (!real || near.length < 2 && !end) z = made(best); else {\n",
    "    const odd = []; if (real) for (const [s, l] of G.slots) if (!held.has(s) && !(me && me.slot === s) && l.some(y => y.e.spec)) odd.push([s, l]);\n"
    "    if (!real || near.length < 2 && !end && !odd.length) z = made(best); else {\n")
sub("near.forEach(ask); z ||= made(best)\n",
    "near.forEach(ask); z ||= made(best)\n"
    "      if (won && top > -1e8) for (const [s, l] of odd) { const o = won, c0 = o.P.get(s), t = c0 ? sub(o.tot, c0.f) : o.tot, put1 = y => { const P = new Map(o.P); P.set(s, y); ask({ ...o, P, tot: add(t, y.f) }) }; if (s === 'Shield' && o.W.two) continue; for (const y of l) if (y.e.spec && y !== c0) put1(y); if (c0 && c0.e.spec) { let b = null, v = -Infinity; for (const y of l) if (!y.e.spec) { const q = this.tell(put(TRY, t, y.f), K); if (q > v) { v = q; b = y } } if (b) put1(b) } }      // (a ring with an attack of its own: only the fight itself tells what it is worth)\n")
open(p, 'w').write(s); print('p88f ok')

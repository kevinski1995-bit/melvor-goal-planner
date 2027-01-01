#!/usr/bin/env python3
"""p88h (Denkfehler 103): gear is chosen for levels rounded down to a multiple of 4, so that its answers can be kept. With up to 3 levels of hitpoints less an outfit is lost by a blow that the player survives in truth, and a slower one was worn: in the Fire God Dungeon a Fire Cape instead of the Cape of Prat (17 % slower) for a blow 1.3 % too hard. Where one of the outfits asked is lost by no more than these levels can make up for, or a better piece was left out because its blow is too hard by no more than that, the answer carries a mark (`tight`) and the gear is chosen again with the hitpoints as they are (kept under those)."""
import sys
J = sys.argv[1]; p = J + '/arms.js'; s = open(p).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
sub("gearUp(a, lvA, eq, ek, sid, must, tank, zone, fix, sp, om, v, task, real = null) {", "gearUp(a, lvA, eq, ek, sid, must, tank, zone, fix, sp, om, v, task, real = null, fine = false) {")
sub("const T = this.T, end = real && tank ===", "const T = this.T, hi = this.cs.indexOf(this.HP), end = real && tank ===")
sub("lv = end ? lvA : lvA.map(l => l < 10 || l > 98 ? l : l - l % 4)", "lv = end ? lvA : lvA.map((l, n) => l < 10 || l > 98 || fine && n === hi ? l : l - l % 4)")
sub("C = (this.fights ||= this.shared()).gear; let z = C.get(key); if (z !== undefined) return z\n",
    "C = (this.fights ||= this.shared()).gear, sure = z => z && z.tight && !fine && lvA[hi] > lv[hi] ? this.gearUp(a, lvA, eq, ek, sid, must, tank, zone, fix, sp, om, v, task, real, true) : z      // lost by a hair with the hitpoints rounded down: once more with the real ones\n"
    "    let z = C.get(key), tight = false; if (z !== undefined) return sure(z); const hair = real && !fine && !end ? 1 + 3.5 / lv[hi] : 0\n")
sub("for (const z of l) { if (z === cur || pas && pas.e === z.e) continue; const q = this.tell(put(TRY, rest, z.f), K); if (q > (g ? g[0] : v0) + 1e-9) g = [q, z] }", "for (const z of l) { if (z === cur || pas && pas.e === z.e) continue; const q = this.tell(put(TRY, rest, z.f), K); if (LOST > 0 && BLOW < hair && !K.dread && q + LOST > v0 + 1e-3) tight = true; if (q > (g ? g[0] : v0) + 1e-9) g = [q, z] }")
sub("const q = this.tell(s ? put(TRY, f, s.f) : f, K); if (!b || q > b[0]) b = [q, w, s] }", "const q = this.tell(s ? put(TRY, f, s.f) : f, K); if (LOST > 0 && BLOW < hair && !K.dread && q + LOST > v0 + 1e-3) tight = true; if (!b || q > b[0]) b = [q, w, s] }")
sub("o.over = r < -1e8 ? this.brink : 0;", "o.over = r < -1e8 ? this.brink : 0; if (o.over > 1 && o.over < 1 + 3.5 / lv[hi]) tight = true;")
sub("    C.set(key, z); return z\n  },\n  toll(i)", "    if (tight) z.tight = true; C.set(key, z); return sure(z)\n  },\n  toll(i)")
open(p, 'w').write(s); print('p88h ok')

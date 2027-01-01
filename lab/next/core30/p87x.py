#!/usr/bin/env python3
"""p87x (Denkfehler 94): which outfits are tried in the real fight is decided by a short form, which is right within 10 % for a single monster, but not for a dungeon with its five different ones: the Water God Dungeon was fought with the Elerine Longbow although the Confetti Crossbow with a shield is 14 % faster and takes less food. In dungeons all outfits (at most four weapons) are tried now."""
import sys
J = sys.argv[1]; p = J + '/arms.js'; s = open(p).read()
a = "near = last ? more : [...more.filter(o => o.v > more[0].v - 0.1).slice(0, 4),"; assert s.count(a) == 1, s.count(a)
s = s.replace(a, "near = last ? more : [...more.filter(o => a.dung !== undefined || o.v > more[0].v - 0.1).slice(0, 4),")
b = "      // further behind than that the short form is hardly ever wrong (0.4 % lost)"; assert s.count(b) == 1, s.count(b)
s = s.replace(b, "      // further behind than that the short form is hardly ever wrong against a single monster; in dungeons it is now and then (1.5 % lost, or the whole fight)")
open(p, 'w').write(s); print('p87x ok')

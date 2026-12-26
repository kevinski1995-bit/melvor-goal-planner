# p39l: a beginning that is 15 % behind may only lack its gloves (Crafting/Runecrafting: 273 -> 238 h in 1.3 s): one second of `vend` before it is given up
import sys
f = sys.argv[1] + '/search.js'; s = open(f).read()
a = "if (z.p.T > 1.15 * made) { z.off = true;"; assert s.count(a) == 1, s.count(a)
s = s.replace(a, "if (z.p.T > 1.15 * made && z.p.T < 1.6 * made) { const a = this.vend(z.p, 1); if (a.T < z.p.T) z.p = a }      // (gloves may be all that it lacks)\n      if (z.p.T > 1.15 * made) { z.off = true;"); open(f, 'w').write(s)

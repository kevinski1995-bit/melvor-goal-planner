# p40d: the small steps of the first two days go right after the attempts of refit, too (the endless search came to it only minutes later)
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
a="if (q !== best) { best = q; if (say) say(q) } } return this.excess(best, Math.min(10, 0.12 * secs))"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"if (q !== best) { best = q; if (say) say(q) } const z = this.T.step ? this.clearing(best) : best; if (z !== best) { best = z; this.led = true; if (say) say(z) } } return this.excess(best, Math.min(10, 0.12 * secs))")
open(p,'w').write(s); print('p40d ok')

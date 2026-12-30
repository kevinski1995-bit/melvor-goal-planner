#!/usr/bin/env python3
"""p70b.py <core folder>: what helps comes as soon as its level is there (seize, p69a: until now nothing called it). Twelve finished plans of kko's 28 goals: 1.4 h shorter in 3.7 s on average (kko, 23.12. 16:40 CET: "gewichte generell bonuse zu holen schwerer falls moeglich und sinnvoll")"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("      const drill = S.tabbed !== best && S.count.forgo","""      if (S.grip !== best && S.count.forgo && S.rest === false && left > 1 && best.T > 7.2e4 && thrives('seize', 0.02, 0.12)) {      // what helps, as soon as its level is there
        S.grip = best; const p = this.seize(best, Math.min(2, left)), s = this.score(p); if (s < was - 1e-6) { best = p; S.vain.clear(); S.dry = 0 } if (Date.now() - t > 5 || s < was - 1e-6) { note('seize', was, this.score(best), t); if (log && s < was - 1) console.log('   seize', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      const drill = S.tabbed !== best && S.count.forgo""")
r("outset: [7, (p, s) => this.outset(","...best.T > 7.2e4 ? { seize: [4, (p, s) => this.seize(p, s)] } : {}, outset: [7, (p, s) => this.outset(")
r("'tidy', 'betimes', 'sooner', 'front', 'tooled', 'anneal'], n: 0","...best.T > 7.2e4 ? ['seize'] : [], 'tidy', 'betimes', 'sooner', 'front', 'tooled', 'anneal'], n: 0")
open(f,'w').write(s); print('p70b',f)

# p89x.py <js folder>: 144, second part: as soon as the best plan changed, what it trains too far is taken away (surfeit), before anything else is tried. Costs nothing while nothing is too much
import sys
d=sys.argv[1]; p=d+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("      if (long && S.count.forgo && left > 3 && clothe(true, left)) continue", "      if (S.ample !== best.genes && left > 0.2) { S.ample = best.genes; const p = this.surfeit(best, Math.min(1.5, left)); if (this.score(p) < was - 1e-6) { S.ample = (best = p).genes; note('excess', was, this.score(best), t); if (log) console.log('   surfeit', (was / 3600).toFixed(2), '->', (this.score(best) / 3600).toFixed(2)); continue } }\n      if (long && S.count.forgo && left > 3 && clothe(true, left)) continue")
r("S.bare = best.genes }\n      const was = this.score(best), t = Date.now(), l = [...S.jobs]", "S.bare = best.genes }\n      if (S.ample !== best.genes && left > 1) { const q = this.surfeit(best, 1.5); if (this.score(q) < this.score(best) - 1e-6) { if (base.p === best) { best = q; base = here(q) } else best = q } S.ample = best.genes }\n      const was = this.score(best), t = Date.now(), l = [...S.jobs]")
open(p,'w').write(s); print('ok')

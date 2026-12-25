# p36q: what the first version of a beginning has too much of goes at once (it orders the wood for a block that is changed later on)
import sys
d = sys.argv[1]; s = open(f'{d}/search.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("  fitted(g, limit = Infinity, fixes = 400) {\n    const make", "  fitted(g, limit = Infinity, fixes = 400) { const p = this.fitting(g, limit, fixes); return p && p.T > 18000 && g.length && !(this.due && Date.now() > this.due) ? this.excess(p, 0.6) : p }      // (what was ordered for a block that was changed later on goes at once)\n  fitting(g, limit, fixes) {\n    const make")
rep("if (this.repair(p, z.p.T, 0, 800, { kept: [], far: 0.3, least: 7200 })) z.p = p; this.priced(l) } return true }", "if (this.repair(p, z.p.T, 0, 800, { kept: [], far: 0.3, least: 7200 })) z.p = p; this.priced(l); z.p = this.excess(z.p, 0.6) } return true }")
open(f'{d}/search.js', 'w').write(s); print('ok')

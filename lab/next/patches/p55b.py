# p55b.py <search.js>: solo: for an amount of GP the simplest plans first (one thing from the first to the last minute). 100'000 GP with a new character: the random first plans took 2 to 4 h, pickpocketing the man takes 1.9 h
import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
i=s.index("  /* several first plans, each brushed for a moment; the best one is returned")
s=s[:i]+r'''  /* The simplest plans for an amount of GP: one thing that can be done right away, from the first to the last minute. For small amounts hardly anything is better, and the random first plans can miss it */
  solo(max = 2) {
    const st = this.start_, seen = new Set(), l = []; let cap = Infinity
    for (const z of this.src(st, 'gp', 0).filter(z => z[1] > 0 && z[1] < 1e6 && z[2].every(q => this.has(st, q))).sort((a, b) => a[1] - b[1])) {
      const k = z[0].key; if (seen.has(k) || seen.size >= 14) continue; seen.add(k); const p = this.plan([this.do(z, ['goal'])]); if (!this.repair(p, cap, 0, 60)) continue; l.push(p); l.sort((a, b) => a.T - b.T); if (l.length >= max) cap = 2 * l[0].T
    } return l.slice(0, max)
  }
'''+s[i:]
r("    const one = S.open[0], lead = () => fit.reduce((a, b) => b.p.T < a.p.T ? b : a).p,","    { const G = this.goal; if (!S.open.length && G.gp > 0 && !G.xp.length && !G.items.length && !G.mxp.length && !(G.own || []).length) for (const p of this.solo()) add(p, null, Date.now()) }\n    const one = S.open[0], lead = () => fit.reduce((a, b) => b.p.T < a.p.T ? b : a).p,")
open(p,'w').write(s); print('ok')

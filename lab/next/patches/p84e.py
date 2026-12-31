# p84e: when Farming reaches 65, 75, 85 (`risen`), Denkfehler 40 (31.12.):
#  - the plots took what gives the most experience right now, and stayed for ever with a herb whose mastery was only a little ahead (Mantalyme with level 16: Farming 75 after 139 h, with Poraxx after 96 h). Now also: one and the same herb all along; the sooner of all counts
#  - a level came only with the harvest of all plots together (every 3.5 h): each new calculation in the middle of a harvest began that time anew, and a plan for Herblore 70 grew by 2.3 h after every step. Now between two harvests as if they came one after the other
#  - what stands on the plots brings its experience, too
#  - a yield at mastery 99 was counted with its bonus twice
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('core.js')
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
i = s.index("  risen(F, l) {"); j = s.index("\n  }\n", i) + 5; old = s[i:j]
assert old.count('for (let n = 0; n < 4000') == 1 and old.count('return L => L <= F.level ? 0 : at.get(L) ?? Infinity') == 1, old[:200]
new = r"""  risen(F, l) {
    const X = this.T.xpt, at = new Map(), free = F.free || [], N0 = free.length, shape = M => (5 + 0.4 * M) * (M >= 99 ? 1.2 : 1), worth = i => HERBXP[HERBS.indexOf(this.T.items[i].replace(/_Herb$/, ''))] || 0, h = l.map(g => ({ i: g.i, x: worth(g.i), L: g.level || 1, s: g.ms / 1000, y: g.yield / shape(this.level(g.mxp || 0)), m0: g.mxp || 0, m: 0 })), rate = +F.rate || 0
    // what stands on the plots brings its experience until they are empty, on average
    const ix = x => typeof x === 'number' ? x : this.T.items.indexOf(x), t1 = N0 ? free.reduce((a, y) => a + Math.max(0, +y || 0), 0) / N0 : 0, stands = (F.ready || []).reduce((a, z) => { const g = h.find(y => y.i === ix(z[0])); return a + (g ? g.x * (+z[2] || 0) : 0) }, 0)
    // what gives the most right now, or always the same herb: one that is not ahead yet can be the better one in the long run
    for (const only of [null, ...h.filter(z => z.L <= F.level)]) {
      let xp = Math.max(F.xp || 0, X[F.level - 1] || 0), t = 0, L = F.level, N = N0; for (const z of h) z.m = z.m0
      // s seconds bring q experience, bit by bit (the plots do not all ripen together)
      const pass = (s, q) => { while (L < 99 && xp + q >= X[L]) { L++; const y = 1.1 * (t + s * Math.max(0, X[L - 1] - xp) / Math.max(q, 1e-9)); if (!(at.get(L) <= y)) at.set(L, y) } t += s; xp += q; if (N0) N = N0 + (F.more || []).filter(z => z[0] > F.level && z[0] <= L).length }      // (the plots that open on the way grow as well)
      if (t1 > 0) pass(t1, stands + rate * t1)
      for (let n = 0; n < 4000 && L < 85 && t < 2e7; n++) {
        let b = N ? only : null, v = 0; if (N && !only) for (const z of h) if (z.L <= L) { const w = z.x * z.y * shape(this.level(z.m)) / z.s; if (w > v) { v = w; b = z } } if (!b && !rate) break; const s = b ? b.s * (b.m >= X[98] && b.m0 < X[98] ? 0.9 : 1) : 7200; let q = rate * s
        if (b) { const M = this.level(b.m), y = b.y * shape(M); q += N * b.x * y; b.m += N * (10 + 2.4 * M) * s * y / 6000 } pass(s, q)
      }
    } return L => L <= F.level ? 0 : at.get(L) ?? Infinity
  }
"""
s = s[:i] + new + s[j:]
wr('core.js', s)

#!/usr/bin/env python3
"""p57y.py <js folder>: job `postpone` of grind: training that goes much faster later on waits. All Skills 99 of a game on its way fought the Cow for seven hours (Strength 56 to 61, 18'000 XP an hour), a hundred hours of ninety thousand an hour came later: the stored plan has these levels from the Leaping Broad Fish, which a game with Fishing 73 does not catch for so long.
What needs the levels asks for them again (repair), at the last moment and in the best way of that time"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
r("  /* Seconds the steps from block k to block n would be shorter by if obstacle g stood there (on) or did not: at the rates they would have, nothing else changed */",
"""  /* Training that goes much faster later on waits: what a step for experience takes against what the later steps of the same skill take for as much. All that promise something go at once, and if that does not do, one half after the other, and so on; what cannot do without the levels asks for them again, in the best way of that time. vain: steps that were tried */
  postpone(p, secs, vain = new WeakSet()) {
    const end = Date.now() + 1000 * secs, leash = this.leash, due = this.due, L = [], S = p.snap; this.leash = 0; this.goods(p)
    try { p.genes.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI' || x.u[0] === 'goal' || vain.has(x)) return; const D = S[k + 1][0] - S[k][0], m = this.meant(x.u); if (!(D > Math.max(300, 1e-4 * p.T)) || m[0] !== 'xp') return; const d = S[k + 1][1].xp[m[1]] - S[k][1].xp[m[1]], t = d > 0 ? this.eased(p, k, m[1], d, true) : 0; if (t > 0 && D - t > Math.max(120, 0.2 * D)) L.push([D - t, x])
    }); L.sort((a, b) => b[0] - a[0]); const tries = L.length ? [L] : []
      while (tries.length && Date.now() < end) {
        const l = tries.shift().filter(z => p.genes.includes(z[1])), no = new Set(l.map(z => z[1])), k = p.genes.findIndex(x => no.has(x)); if (k < 0) continue; const q = this.clone(p); q.genes = p.genes.filter(x => !no.has(x)); this.due = Math.min(due || Infinity, Date.now() + 6000); let ok; try { ok = this.repair(q, p.T, k, 60 + 20 * l.length) } finally { this.due = due }
        if (this.attlog) this.attlog('postpone', l.length, 'hope', (l.reduce((t, z) => t + z[0], 0) / 60).toFixed(1), 'got', ok ? ((p.T - q.T) / 60).toFixed(1) : JSON.stringify(q.why && [q.why.kind, q.why.what]).slice(0, 60)); if (ok && this.score(q) < this.score(p) - 1) p = q; else if (l.length > 1) { const n = l.length >> 1; tries.push(l.slice(0, n), l.slice(n)) } else vain.add(l[0][1]) }
    } finally { this.leash = leash; this.look(p) } return p
  }
  /* Seconds the steps from block k to block n would be shorter by if obstacle g stood there (on) or did not: at the rates they would have, nothing else changed */""")
r("attire: [6, (p, s) => this.attire(p, s, S.dressed ||= new WeakMap())],","attire: [6, (p, s) => this.attire(p, s, S.dressed ||= new WeakMap())], postpone: [6, (p, s) => this.postpone(p, s, S.waited ||= new WeakSet())],")
r("['armour', 'tabs', 'excess']","['armour', 'postpone', 'tabs', 'excess']")
r("'assay', 'ripen', 'tarry', 'attire', 'uneaten', 'strip',","'assay', 'ripen', 'tarry', 'attire', ...this.lengthy(best) ? [] : ['postpone'], 'uneaten', 'strip',")
open(p,'w').write(s); print('p57y ok')

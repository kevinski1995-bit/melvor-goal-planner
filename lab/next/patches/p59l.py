#!/usr/bin/env python3
"""p59l.py <js folder>: a plan whose money steps earn far less than they did (made before a rule changed what may be sold: Master Farmer brought 60'000 GP an hour with its seeds, 10'000 without): every such step at once gets the way that earns fastest at its time.
`vend` looks at one step after the other with a repair each, 3 s for the first of them"""
import sys
d=sys.argv[1]; s=open(d+'/search.js').read()
a="  vend("; i=s.index('\n  vend(')+1
s=s[:i]+"""  /* a plan whose money steps earn far less than they could (it was made before a rule changed what may be sold): every one of them at once gets the way that earns fastest at its time, and one repair for all; again as long as it helps. Returns the plan itself when nothing is won */
  regild(p, secs = 6, lim = 0.75) {
    const end = Date.now() + 1000 * secs, due = this.due; for (let r = 0; r < 4 && Date.now() < end; r++) {
      const g = p.genes.slice(); let n = 0; for (let k = 0; k < g.length && Date.now() < end; k++) {
        const x = g[k]; if (x.k !== 'do' || x.u[0] !== 'gp') continue; const st = p.snap[k][1], t = p.snap[k + 1][0] - p.snap[k][0], got = this.funds(p.snap[k + 1][1]) - this.funds(st); if (!(t > 120) || !(got > 0)) continue
        let b = null; for (const z of this.src(st, 'gp') || []) if (!(b && z[1] >= b[1]) && !(z[2] && z[2].some(q => !this.has(st, q)))) b = z; if (b && b[1] < lim * t / got && b[0].key !== x.a) { g[k] = this.do(b, x.u); n++ }
      } if (!n) break; const q = this.plan(g); this.due = Math.max(end, Date.now() + 1500); let ok = false; try { ok = this.repair(q, p.T, 0, 1500) } finally { this.due = due } if (!ok || !(this.score(q) < this.score(p))) break; p = q
    } return p
  }
"""+s[i:]
open(d+'/search.js','w').write(s); print('p59l ok')

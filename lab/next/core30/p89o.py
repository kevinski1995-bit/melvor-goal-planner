#!/usr/bin/env python3
"""p89o.py <js folder>: (132, more of it, try-out) the random changes of supplies (variant, tabs) are bold, too"""
import sys
D=sys.argv[1]; p=D+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("if (!this.swiftly(() => this.repair(q, top, Math.min(k, q.snap.length - 1), m === 'ruin' || m === 'style' || m === 'shun' ? 60 : 25))) continue","if (!this.boldly(m === 'variant' || m === 'tabs', () => this.swiftly(() => this.repair(q, top, Math.min(k, q.snap.length - 1), m === 'ruin' || m === 'style' || m === 'shun' ? 60 : 25)))) continue")
r("if (!this.repair(q, p.T - 1 + more, Math.min(from, q.snap.length - 1), 40)) continue; let r = more","if (!this.boldly(n === 'variant', () => this.repair(q, p.T - 1 + more, Math.min(from, q.snap.length - 1), 40))) continue; let r = more")
r("  anneal(pl, secs, T0 = 0.02, log = 0) {","""  /* (a change of supplies: the repair leaves what it puts into the step, see ontrial) */
  boldly(on, f) { const was = this.bold; if (on) this.bold = true; try { return f() } finally { this.bold = was } }
  anneal(pl, secs, T0 = 0.02, log = 0) {""")
open(p,'w').write(s); print('p89o ok')

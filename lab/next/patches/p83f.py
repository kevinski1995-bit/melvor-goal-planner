#!/usr/bin/env python3
"""p83f.py <js folder>: (on js83e) trimmed: with plots, what a timed step asks them for depends on its length, so the stored form of a plan (timed steps end a tenth after the time they really take) played differently from what was shown (107 h became 149 h after the repair)"""
import sys
D=sys.argv[1].rstrip('/')+'/'
def r(f,a,b,n=1):
    s=open(D+f).read(); assert s.count(a)==n,(f,a[:60],s.count(a)); open(D+f,'w').write(s.replace(a,b))
r('search.js',"  /* purchases in plan p of what stands there already: they do nothing, and every replay goes through them */\n","""  /* with plots: what a timed step asks them for depends on its length, and what it leaves there is missing or left for later steps. So a stored plan gets the lengths that its steps really take (a tenth more) only where all of it still plays the same */
  trimmed(p, secs = 0.6) {
    if (this.farm === null || !(p.snap.length > p.genes.length)) return p; const len = (q, k) => (q.snap[k + 1][0] - q.snap[k][0]) * 1.1 + 5, L = []; p.genes.forEach((x, k) => { if (x.k === 'do' && x.u[0] === 'sec' && x.u[2] > len(p, k) + 0.01) L.push(k) }); if (!L.length) return p
    const slims = this.slims, given = this.given_, end = Date.now() + 1000 * secs; this.slims = false; this.given_ = true; let q = p
    const go = l => {
      if (!l.length || Date.now() > end) return; const r = this.clone(q); r.genes = q.genes.map((x, k) => l.includes(k) && x.u[2] > len(q, k) ? { ...x, u: ['sec', x.u[1], len(q, k), ...x.u.slice(3)] } : x); let ok = false
      try { this.simulate(r, l[0], q.T + 60); ok = Math.abs(r.T - q.T) < 1 && r.genes.length === q.genes.length } catch (e) { if (!(e instanceof Short)) throw e } if (ok) q = r; else if (l.length > 1) { const h = l.length >> 1; go(l.slice(0, h)); go(l.slice(h)) }
    }
    try { go(L) } finally { this.slims = slims; this.given_ = given } return q
  }
  /* purchases in plan p of what stands there already: they do nothing, and every replay goes through them */
""")

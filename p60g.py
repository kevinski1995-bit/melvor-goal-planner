#!/usr/bin/env python3
"""p60g.py <js dir>: a full bank: the early slots are worked out with the prices of up to three moments (as they are, after a quarter of the plan, at its end), the best result counts. The same five slots cost 189 minutes with one and 27 with another"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
rep("""  roomy(p, secs = 5, each = 900, share = 0.04, hours = 48, keep = false) {
""","""  roomy(p, secs = 5, each = 900, share = 0.04, hours = 48, keep = false) {
    const t0 = Date.now(), had = this.slotsBy, full = this.under && this.occ > 0 && p.snap.length > p.genes.length && this.loot < Infinity && !this.lease, S = p.snap[0][1], bare = full ? this.slots(S) - Math.max(this.occ, this.filled(S)) : 9
    if (keep || !(bare < 5)) return this.roomy_(p, secs, each, share, hours, keep)
    /* a bank that is full now: what the first slots cost depends on what the plan does instead, and that on the prices (the same five slots: 189 or 27 minutes). So with the prices of up to three moments, the best one counts; an hour that the
       fifth free place comes later is worth 20 minutes of the plan */
    const was = this.priced(), want = S.bank + Math.ceil(5 - bare), left = () => secs - (Date.now() - t0) / 1000; let best = null, dt = 0; try {
      for (const at of [-1, 0.25, 1]) {
        if (best && left() < 0.4 * dt + 0.1) break; const t1 = Date.now(); if (at >= 0) this.estimate(p.snap[at < 1 ? Math.max(0, p.snap.findIndex(z => z[0] >= at * p.T)) : p.genes.length][1]); this.slotsBy = had
        const q = this.roomy_(p, left(), each, share, hours, false), b = this.early_.bought.find(z => z[1] >= want), v = this.score(q) + 1200 * Math.min(48, b ? b[0] : 48); if (!best || v < best.v) best = { q, v, by: this.slotsBy, e: this.early_, r: this.roomed }; dt = (Date.now() - t1) / 1000
      }
    } finally { this.priced(was) } this.slotsBy = best.by; this.early_ = best.e; this.roomed = best.r; return best.q
  }
  roomy_(p, secs, each, share, hours, keep) {
""")
open(f,'w').write(s); print('p60g ok')

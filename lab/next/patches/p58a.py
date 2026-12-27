#!/usr/bin/env python3
"""p58a.py <js folder>: a stored plan that is taken over into a game on its way (refit) gets the levels for better weapons at once (armour), and all further attempts keep them: found after 90 s before, when all attempts were through (All Skills 99: 20 h of 1'465)"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
# armour tells what it put before which block
r("if (ok && this.score(r) < this.score(best || p) - 1e-6) { best = r; top ||= v } }","if (ok && this.score(r) < this.score(best || p) - 1e-6) { best = r; top ||= v; put = [g[k], [...w, ...(y ? [y] : [])]] } }")
r("let best = null, top = 0; for (const [v, i, k, s, c, lack] of L) {","let best = null, top = 0, put = null; for (const [v, i, k, s, c, lack] of L) {")
r("if (stat) stat.ok = (stat.ok || 0) + 1; p = best; more = true }","if (stat) { stat.ok = (stat.ok || 0) + 1; if (stat.put) stat.put.push(put) } p = best; more = true }")
# refit
r("    const mean = [rough, near].map(f => {","""    if (best && this.lengthy(best)) {      // levels and equipment for all long fights at once: what helps goes into the stored plan as well, before the same blocks, so that the further attempts have it too
      const g = { put: [] }, q = this.armour(best, Math.min(6, 0.15 * secs), g), w = q.T + (limit < Infinity ? this.regain(q) : 0); if (q !== best && w < low - 60) { low = w; best = q; const same = (x, y) => y.k === x.k && y.a === x.a && y.u && y.u[0] === x.u[0] && y.u[1] === x.u[1] && !(y.u[0] === 'xp' && Math.abs(y.u[2] - x.u[2]) > 1); let from = 0; for (const [x, l] of g.put.sort((a, b) => q.genes.indexOf(a[0]) - q.genes.indexOf(b[0]))) { const i = rest.findIndex((y, n) => n >= from && same(x, y)); if (i >= 0) { rest = [...rest.slice(0, i), ...l.map(y => ({ ...y })), ...rest.slice(i)]; from = i } } if (say) say(q) }
    }
    const mean = [rough, near].map(f => {""")
open(p,'w').write(s); print('p58a ok')

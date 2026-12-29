#!/usr/bin/env python3
"""p60a.py <js folder>: a running game whose bank is full now gets slots first (kko, 29.12. 11:55 CET: 'mein inventar ist voll', and 23.12. 12:52, 21:08, 24.12. 11:34 CET).
roomy: in parts that can be paid soon (what about 45 minutes bring, then until LOW are free, then the cushion), with limits of their own: an hour of the plan for a slot (1.5 for the cushion), 4 % of the plan in all"""
import sys
d=sys.argv[1]; p=d+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    if s.count(a)!=n: sys.exit('p60a: %d times: %s'%(s.count(a),a[:90]))
    s=s.replace(a,b)
r("""full = k => this.filled(p.snap[k][1]) + off, money = k => this.funds(p.snap[k][1])
""","""full = k => this.filled(p.snap[k][1]) + off, money = k => this.funds(p.snap[k][1])
    /* The bank of the game is full now (kko, 29.12. 11:55 CET, "mein inventar ist voll"): slots come first, in parts that can be paid soon. rush: slots bought in all, seconds of the plan that each of them may cost: what about 45 minutes bring (at least one), then until LOW are free, then the cushion */
    const now = p.snap[0][1], bare = this.occ > 0 ? this.slots(now) - full(0) : LOW, rush = []; let dues = 0; if (bare < LOW) {
      let top = 0, m = 1; for (const z of this.src(now, 'gp')) if (z[1] > 0 && 1 / z[1] > top && z[2].every(q => this.has(now, q))) top = 1 / z[1]; while (m < LOW - bare && pr[now.bank + m + 1] - pr[now.bank] - money(0) <= 2700 * top) m++
      for (const [n, c] of [[m, 3600], [Math.ceil(LOW - bare), 3600], [Math.ceil(this.cushion - bare), 5400]]) if (now.bank + n < pr.length && !(rush.length && now.bank + n <= rush[rush.length - 1][0])) rush.push([now.bank + n, c]) }
""")
r("""      const g = p.genes, N = g.length; for (; k < N && p.snap[k][0] < near; k++) {
""","""      const g = p.genes, N = g.length; if (rush.length) while (k < N && g[k].k !== 'do') k++; else for (; k < N && p.snap[k][0] < near; k++) {
""")
r("""      const get = (n, last, f = 1) => {      // when""","""      if (rush.length) {      // the sooner the better: an hour of waiting counts as much as half an hour of the plan
        const [n, each] = rush.shift(), m = n - st.bank; if (!(m > 0)) continue; const most = Math.min(0.04 * T0, dues + each * m + 0.004 * T0) - (p.T - T0), L = [k, ...[1, 2, 4, 8].map(h => p.snap.findIndex((z, i) => i < N && g[i].k === 'do' && z[0] >= t + 3600 * h))].filter((y, i, a) => y >= k && a.indexOf(y) === i); let b = null, v = Infinity
        for (const y of L) { const w = (p.snap[y][0] - t) / 2; if (w > v || Date.now() > end) break; const z = put(y === k ? first(n) : y, n, Math.min(most, v - w)), x = z ? z[0].T - p.T + (z[1] - t) / 2 : Infinity; if (x < v) { v = x; b = z } }
        if (!b) { if (Date.now() >= end) { stat.open = true; break } continue } dues += each * m; p = b[0]; by.push([b[1], n]); this.slotsBy = by.slice(); stat.bought.push([+(b[1] / 3600).toFixed(2), n, +((p.T - T0) / 60).toFixed(1)]); k = b[3] + 1; continue
      }
      const get = (n, last, f = 1) => {      // when""")
open(p,'w').write(s); print('p60a ok')

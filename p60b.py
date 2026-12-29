#!/usr/bin/env python3
"""p60b.py <js folder>: early purchases (roomy) leave the later ones of the plan as they are.
A purchase takes +10 more than the block needs that asks for it. With ten early slots another block is the first to ask, it needs more, and the later purchase grew; and one slot that was missing made it four more
('bank' in mend: +3 when it happens again and again): 88 -> 92 at 1.2 M GP each, 8 of the 11 hours that ten early slots seemed to cost in a plan of 580 h (game of 29.12.).
What the plan has bought before is sure now (see placing): it is enough as long as every block fits; when one is missing it is one more, not four"""
import sys
d=sys.argv[1]; p=d+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    if s.count(a)!=n: sys.exit('p60b: %d times: %s'%(s.count(a),a[:90]))
    s=s.replace(a,b)
r(""" || this.lease || !(p.snap.length > p.genes.length)) return p
    if (!keep && p.genes.some(x => x.k === 'slots' && x.q)) {""",""" || this.lease || !(p.snap.length > p.genes.length)) return p
    if (this.occ > 0) { this.sure ||= new WeakSet(); for (const x of p.genes) if (x.k === 'slots') this.sure.add(x) }      // what the plan buys later on is enough as long as every block fits: with early slots another block is the first to ask, and a cushion on top of what that one needs would be new slots at the highest price
    if (!keep && p.genes.some(x => x.k === 'slots' && x.q)) {""")
r("try { k = this.mend(q, e) } finally { this.stuck_ = stuck; this.back_ = back } if (k === null ||","try { k = this.mend(q, e) } finally { this.stuck_ = stuck; this.back_ = back } if (k !== null) this.relieve(p, q); if (k === null ||")
r(" let dues = 0; if (bare < LOW) {"," let dues = 0, base = T0; if (bare < LOW) {")
r("const g = p.genes, N = g.length; if (rush.length) while (k < N && g[k].k !== 'do') k++; else for","const g = p.genes, N = g.length; if (rush.length) while (k < N && g[k].k !== 'do') k++; else { if (dues > 0) { base = p.T; dues = 0 } for")
r("this.slotsBy = by.slice() }      // one that the plan has there anyhow\n      } if (k >= N","this.slotsBy = by.slice() }      // one that the plan has there anyhow\n      } } if (k >= N")
r("Math.max(each * (n - st.bank), 0.004 * T0)) - (p.T - T0), dear = last ? last[0].T - p.T + 120 * (n - last[2]) : 0; if (last) {","Math.max(each * (n - st.bank), 0.004 * T0)) - (p.T - base), dear = last ? last[0].T - p.T + 120 * (n - last[2]) : 0; if (n > fin && (pr[n] - pr[fin] - money(N)) * quick > 1.5 * most) return null; if (last) {")
r("const get = (n, last, f = 1) => {      // when","const fin = p.snap[N][1].bank; let quick = 0; for (let i = 0; i < N; i++) if (g[i].k === 'do' && g[i].u[0] === 'gp') { const d = p.snap[i + 1][0] - p.snap[i][0], f = money(i + 1) - money(i); if (d > 60 && f > 0 && (!quick || d / f < quick)) quick = d / f }      // quick: seconds for a GP where the plan makes money fastest: slots that it does not buy anyway take at least that\n      const get = (n, last, f = 1) => {      // when")
r("z[0] >= t + 3600 * h)), l].filter((y, i, a) => y >= k && a.indexOf(y) === i)","z[0] >= t + 3600 * h)), l].filter((y, i, a) => y >= k && a.indexOf(y) === i && p.snap[y][1].bank < n)")
r("  /* the prices of the start, worked out once */",'''  /* Plan q is plan p with slots that are bought earlier: the next purchase of slots behind them costs that much less, and the block for money right before it earns that much less. (Without that the money lay there to the end: 4 of the 7 hours that five early slots cost) */
  relieve(p, q) {
    const g = q.genes, old = new Set(p.genes), i = g.findIndex(x => x.k === 'slots' && !old.has(x)); if (i < 0) return; const h = g.findIndex((x, n) => n > i && x.k === 'slots'), y = g[h - 1]; if (h < 0 || !y || y.k !== 'do' || y.u[0] !== 'gp') return
    const n = p.genes.indexOf(y), was = p.genes.slice(0, n < 0 ? 0 : n).reduce((m, x) => x.k === 'slots' ? Math.max(m, x.n) : m, this.start_.bank), d = this.slotp[Math.min(g[i].n, g[h].n)] - this.slotp[was]; if (n >= 0 && d > 0 && y.u[2] - d > p.snap[n][1].gp + 1) g[h - 1] = { ...y, u: ['gp', y.u[1], y.u[2] - d, ...y.u.slice(3)] }
  }
  /* the prices of the start, worked out once */''')
open(p,'w').write(s)
p=d+'/planner.js'; s=open(p).read()
r("if (y && y.k === 'slots') g[j - 1] = { ...y, n: n > y.n ? n + (this.again_ > 3 && !full ? 3 : 0) : y.n, ...(q && { q: 1 }) }; else g.splice(j, 0,","if (y && y.k === 'slots') { const kept = !!this.sure && this.sure.has(y); g[j - 1] = { ...y, n: n > y.n ? n + (this.again_ > (kept ? 12 : 3) && !full ? 3 : 0) : y.n, ...(q && { q: 1 }) }; if (kept) this.sure.add(g[j - 1]) } else g.splice(j, 0,")
open(p,'w').write(s); print('p60b ok')

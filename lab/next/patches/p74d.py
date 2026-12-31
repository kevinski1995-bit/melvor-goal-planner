#!/usr/bin/env python3
"""p74d.py <core folder>: (after p74c) Denkfehler 10, part 2. A long Firemaking step moved behind Summoning 90 was to burn with Devil tablets, but the repair asked "is it worth making them?", with a price per
tablet three to four times too high (12 s and 6.8 s instead of 1.8 s) and with the value of the Summoning experience taken from the OLD plan, where Summoning is trained before (= nothing). So it went on without them, and
cleft never brought anything in the worker. BOLD=1: a move that tries tablets makes them, and the whole plan decides (2: only cleft); SIDE=1: experience that a later block of the CHANGED plan trains for counts"""
import sys,os
f=sys.argv[1]+'/planner.js'; s=open(f).read(); B=os.environ.get('BOLD','1'); SD=os.environ.get('SIDE','1')
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
if B!='0':
    r("        if (z.spare !== undefined && g[k].k === 'do' && !g[k].e && !(1.2 * this.fairly(","        if (z.spare !== undefined && g[k].k === 'do' && !g[k].e && !(this.bold%s && this.tabOf.includes(what)) && !(1.2 * this.fairly("%(' === 2' if B=='2' else ''))
if SD=='1':
    r("this.goods(B); t += this.eased(B, k[1], -1 - i, n, true); continue }","this.goods(B); t += Math.max(this.eased(B, k[1], -1 - i, n, true), this.lessons(pl, z.k, st, -1 - i, n, B)); continue }")
    r("  /* A plan that was changed somewhere lacks something at block z.k.","""  /* seconds that n experience in skill s saves the training that the CHANGED plan has behind block k (in the plan of origin B it may stand before), at the rate the same training had there */
  lessons(pl, k, st, s, n, B) {
    let m = pl.genes.length - 1; while (m > k && !(pl.genes[m].k === 'do' && pl.genes[m].u[0] === 'xp' && pl.genes[m].u[1] === s)) m--; if (m <= k) return 0; const x = pl.genes[m], d = x.u[2] - st.xp[s], l = B.goods_.xp.get(s); if (!(d > 0) || !l || !l.length) return 0
    let r = 0, most = 0; for (const [b, y, t] of l) if (B.genes[b].a === x.a && t > most) { most = t; r = t / y } return Math.min(n, d) * r
  }
  /* A plan that was changed somewhere lacks something at block z.k.""")
open(f,'w').write(s)
if B=='2':
    f=sys.argv[1]+'/search.js'; s=open(f).read()
    r("bold = this.bold; this.bold = true; let ok; try { ok = this.repair(q, 1.3 * p.T,","bold = this.bold; this.bold = 2; let ok; try { ok = this.repair(q, 1.3 * p.T,"); open(f,'w').write(s)
print('p74d',f,'BOLD',B,'SIDE',SD)

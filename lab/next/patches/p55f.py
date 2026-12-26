#!/usr/bin/env python3
"""p55f.py <search.js>: `useless` may cost up to a minute (0.02 % of the plan) when it takes away a purchase or a step nobody needs (1000 Mining Gloves stayed in a plan of 116 h without any mining, because it was a second longer without them), and steps of less than a minute are tried, too"""
import sys
f = sys.argv[1]; s = open(f).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (c, a[:90]); s = s.replace(a, b)
rep("stat.tried++; if (!this.repair(q, p.T + 0.5, k, fixes) || !(q.genes.length < p.genes.length || q.T < p.T - 1) || !(this.score(q) < this.score(p) + 0.5)) return false;", "stat.tried++; const slack = Math.max(0.5, Math.min(60, 2e-4 * p.T)); if (!this.repair(q, p.T + slack, k, fixes) || !(q.genes.length < p.genes.length || q.T < p.T - 1) || !(this.score(q) < this.score(p) + slack)) return false;")
rep("return x.k === 'do' && t > 0.01 && t < 6 && !M.has(x) })) { if (Date.now() > end) break; if (!without([x], 3)) M.add(x) }", "return x.k === 'do' && t > 0.01 && t < 60 && !M.has(x) && !Q.has(x) })) { if (Date.now() > end) break; const k = p.genes.indexOf(x); if (k < 0) continue; const t = p.snap[k + 1][0] - p.snap[k][0]; if (t < 6 ? !without([x], 3) : !without([x], 0)) (t < 6 ? M : Q).add(x) }")
open(f, 'w').write(s)

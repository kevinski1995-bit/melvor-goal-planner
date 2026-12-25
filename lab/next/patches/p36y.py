#!/usr/bin/env python3
# p36y: the first plan of several goals shows earlier: each list of the derby is put together when its turn comes, and the first one is shown as soon as it plays (before the second time with fresh prices)
import sys, os
D = sys.argv[1]; f = os.path.join(D, 'search.js'); t = open(f).read()
def rep(a, b, n=1):
    global t
    assert t.count(a) == n, (t.count(a), a[:120]); t = t.replace(a, b)
rep("fitted(g, limit = Infinity, fixes = 400) { const p = this.fitting(g, limit, fixes);", "fitted(g, limit = Infinity, fixes = 400, soon = null) { const p = this.fitting(g, limit, fixes, soon);")
rep("  fitting(g, limit, fixes) {\n", "  fitting(g, limit, fixes, soon = null) {      // soon: is told of the first plan that plays\n")
rep("const b = make(), l = this.priced(); try { return this.repair(b, ok ? a.T : limit", "if (ok && soon) soon(a); const b = make(), l = this.priced(); try { return this.repair(b, ok ? a.T : limit")
rep("    for (const g of lists) {\n      this.lines = null; this.slotsBy = null; const t = Date.now(), z = { g,", "    for (const f of lists) {\n      this.lines = null; this.slotsBy = null; const t = Date.now(), g = typeof f === 'function' ? f() : f, z = { g,")
rep("l.length ? 3 * Math.min(...l.map(z => z.p.T)) : Infinity) }", "l.length ? 3 * Math.min(...l.map(z => z.p.T)) : Infinity, 400, l.length ? null : tell) }")
open(f, 'w').write(t); print('ok')

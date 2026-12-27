#!/usr/bin/env python3
"""p59g.py <js folder>: harness for plans of middle length: first the plan as it is, and only then, with time left and once for every few percent, the one with the step for Summoning at its end; a choice that promises much is tried up to four times (what the repair comes up with is a matter of chance)"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:140]); s=s.replace(a,b)
r("const top = this.gXp[SM], k = top > 0 ? p.genes.findIndex(x => mine(x) && x.u[2] >= top - 1) : -1; if (k >= 0 && p.genes.slice(k + 1).some((x, n) => x.k === 'do' && dur(p, k + 1 + n) > 600)) {",
  "const top = this.gXp[SM], atend = () => { const k = top > 0 ? p.genes.findIndex(x => mine(x) && x.u[2] >= top - 1) : -1; if (k >= 0 && p.genes.slice(k + 1).some((x, n) => x.k === 'do' && dur(p, k + 1 + n) > 600)) {")
r("else late = q } }      // (behind at first when what that step brings has paid for something: with its tablets it may come out ahead all the same)",
  "else late = q } } }; if (long) atend()      // (behind at first when what that step brings has paid for something: with its tablets it may come out ahead all the same)\n      const often = (h, p) => 1 + Math.min(3, Math.floor(h / (0.008 * p.T)))      // how many times a choice that promises h seconds is tried: the repair makes up for its tablets in another way each time")
r("t0 - t > 60 && !M.has(c)).map(","t0 - t > 60 && !((M.get(c) || 0) >= often(t0 - t, p))).map(")
r("const put = (p, k, x, c) => { const M = no.get(x); M.add(c);","const put = (p, k, x, c) => { const M = no.get(x); M.set(c, (M.get(c) || 0) + 1);")
r("no.set(y, new Set(M)); this.bold = true","no.set(y, new Map(M)); this.bold = true")
r("if (!no.has(x)) no.set(x, new Set()); this.glance(p, k)","if (!no.has(x)) no.set(x, new Map()); this.glance(p, k)")
r("const a = this.act(x.a), M = no.get(x) || new Set(); no.set(x, M);","const a = this.act(x.a), M = no.get(x) || new Map(); no.set(x, M);")
r("t0 - t > Math.max(60, w ? w[0] : 0) && !M.has(c)) w = [t0 - t, x, c]","t0 - t > Math.max(60, w ? w[0] : 0) && !((M.get(c) || 0) >= often(t0 - t, p))) w = [t0 - t, x, c]")
r("      if (late) { const stop = end;",
  "      if (!long) { const g = p.genes.find(x => mine(x) && x.u[2] >= top - 1), M = this.moved_ ||= new WeakMap(), stop = end; end = Math.min(stop, Date.now() + Math.max(1200, 0.6 * (stop - Date.now()))); p = wear(p); end = stop; if (g && stop - Date.now() > 2000 && !(p.T > 0.97 * M.get(g))) { M.set(g, p.T); atend() } }\n      if (late) { const stop = end;")
r("S.tabbed = best; const p = this.harness(best, Date.now() + 1000 * Math.min(1.2, left))","S.tabbed = best; const p = this.harness(best, Date.now() + 1000 * Math.min(S.count.tabs ? 1.2 : 3, left))")
open(p,'w').write(s); print('p59g ok')

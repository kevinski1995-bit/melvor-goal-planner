#!/usr/bin/env python3
"""p74b.py <core folder>: (after p74a) harness remembered for good which tablets it had tried in a step: a search of 60 s stood still at 84.2 h for 30 s, and a new one took 5 h off in 4 s. What was tried counts only as long as the plan is about as long as it was then (1 %, long plans 3 %),
and after a round in which nothing helped everything is open again, at most every 15 s; a round that ran out of time goes on next time (it counted as finished in plans that train little)"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("const SM = this.SUM, kept = this.unworn ||= new WeakMap(), leash = this.leash;","const SM = this.SUM, kept = this.unworn ||= new WeakMap(), leash = this.leash, tried = (M, c, p) => M.has(c) && Math.abs(M.get(c) / p.T - 1) < (this.lengthy(p) ? 0.03 : 0.01);")
r("t0 - t > 60 && !M.has(c)).map(","t0 - t > 60 && !tried(M, c, p)).map(")
r("M.add(c); let won = null, paid = false","M.set(c, p.T); let won = null, paid = false")
r("if (y.a === x.a) no.set(y, new Set(M));","if (y.a === x.a) no.set(y, new Map(M));")
r("if (!no.has(x)) no.set(x, new Set());","if (!no.has(x)) no.set(x, new Map());")
r("M = no.get(x) || new Set(); no.set(x, M);","M = no.get(x) || new Map(); no.set(x, M);")
r("t0 - t > Math.max(60, w ? w[0] : 0) && !M.has(c)) w =","t0 - t > Math.max(60, w ? w[0] : 0) && !tried(M, c, p)) w =")
r("if (look) S.seen = p; else if (!(this.wish_ > 0) && (!much || d < 0.95 * most)) S.tabbed = best;","if (look) S.seen = p; else if (!(this.wish_ > 0) && d < 0.95 * most) { S.tabbed = best; if (s > was - 1e-6 && drill > 0.02 && now() - (S.wiped || 0) > 15000) { S.wiped = now(); this.unworn = S.tabbed = null } }")
r("{ tabs: [12, (p, s) => this.harness(p, Date.now() + 1000 * s)] }","{ tabs: [12, (p, s) => { const t = Date.now(), q = this.harness(p, t + 1000 * s); if (this.score(q) > this.score(p) - 1e-6 && Date.now() - t < 800 * s) this.unworn = null; return q }] }")
open(f,'w').write(s); print('p74b',f)

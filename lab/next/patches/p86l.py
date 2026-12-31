#!/usr/bin/env python3
"""p86l.py <js folder>: small steps (herd): up to half an hour instead of a quarter: a chain like iron ore, bars, throwing knives, a cow until Ranged 14 for a purchase 200 hours later hung on a step of 17 minutes. What could not go because another step needed it right there is tried again once that one
has gone or moved. And the plan never gets more than 5 s longer in all. Also a kind of work of the search"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('search.js',[
("  herd(p, secs = 1, small = 900) {","  herd(p, secs = 1, small = 1800) {"),
("S = this.herded_ ||= new WeakSet(); this.lazes = S; try","S = this.herded_ ||= new WeakMap(); this.lazes = S; try"),
("    const M = this.lazes ||= new WeakSet(); let all = true; for (const x of l.reverse()) {","    const M = this.lazes ||= new WeakMap(), T0 = p.T; let all = true; for (const x of l.reverse()) {"),
("      if (M.has(x)) continue; if (Date.now() > end)","      if (M.has(x)) continue; let by = null; if (Date.now() > end)"),
("{ try { this.simulate(q, i, p.T + 60); ok = true } catch (e) { if (!(e instanceof Short)) throw e; if (at < 0 && own(e))","{ try { this.simulate(q, i, p.T + 60); ok = true } catch (e) { if (!(e instanceof Short)) throw e; by ||= q.genes[e.k] || null; if (at < 0 && own(e))"),
("      if (ok && q.T < p.T + 5 && q.genes.length <= p.genes.length) { p = q; if (at < 0) stat.gone++; else stat.moved++ } else M.add(x)","      if (ok && q.T < p.T + 5 && q.T < Math.max(p.T + 0.5, T0 + 5) && q.genes.length <= p.genes.length) { p = q; if (at < 0) stat.gone++; else stat.moved++; for (const y of l) if (M.get(y) === x) M.delete(y) } else M.set(x, by)      // (by: the step that needs it there)"),
("const S = this.groomed_ ||= { lazes: new WeakSet(), twins","const S = this.groomed_ ||= { lazes: new WeakMap(), twins"),
("lazy: [4, (p, s) => this.lazy(p, s)], ","lazy: [4, (p, s) => this.lazy(p, s)], herd: [4, (p, s) => this.herd(p, s)], "),
("'banks', 'lazy', 'bounded',","'banks', 'lazy', 'herd', 'bounded',"),
])
print('p86l ok')

#!/usr/bin/env python3
"""p73b.py <core folder>: (after p73a) steps that only run for a time, with no word of what for, get an aim: the experience of the goal that they bring, else what is missing first without them. 8 % of all hours in the stored plans (18'000 of 224'000 h, 969 of 2'298 plans) are such steps, and no other change knows what they are good for"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("  lengthy(p) { return p.T > 360000 && p.genes.length > 150 }\n","""  lengthy(p) { return p.T > 360000 && p.genes.length > 150 }
  /* Steps that only run for a time, with no word of what for (stored plans are full of them: eight hours of Raw Shark, there for Summoning), end with what they are there for: the experience that the goal wants, first in their own skill, or what is missing first without them. The plan
     plays the same; but when that comes from somewhere else later on, the step gets shorter by itself, and other changes know what it is good for. least: seconds */
  avow(p, least = 300) {
    if (!(p.snap.length > p.genes.length)) return p; const G = this.gXp, no = this.avowed_ ||= new WeakSet(); let low = this.HP; for (let k = 0; k < p.genes.length; k++) {
      const x = p.genes[k], u = x.u; if (x.k !== 'do' || x.a === 'AGI' || u[0] !== 'sec' || u[1] || u.length > 3 || no.has(x) || !(p.snap[k + 1][0] - p.snap[k][0] > least)) continue; no.add(x)
      const A = p.snap[k][1], B = p.snap[k + 1][1], own = this.act(x.a).skill, set = v => { const y = { ...x, u: v }, q = this.clone(p); q.genes[k] = y; try { this.simulate(q, k, p.T + 6) } catch (e) { if (!(e instanceof Short)) throw e; return false } if (!(q.T <= p.T + 5)) return false; no.add(y); p = q; return true }
      let z = -1, f = 0.02; const F = this.goal.fill || [], pool = s => F.some(q => q[0] === s && B.pool[s] > A.pool[s] + 1 && B.pool[s] <= q[1] + 1e-3) && set(['fill', s, B.pool[s]]); if (own >= 0 && !(G[own] > A.xp[own]) && pool(own)) continue
      for (let s = 0; s < this.nS; s++) { const g = B.xp[s] - A.xp[s], v = g > 1 && s !== low && G[s] > 0 && B.xp[s] <= G[s] + 1 ? g / G[s] + (s === own ? 1 : 0) : 0; if (v > f) { f = v; z = s } } if (z >= 0 && set(['xp', z, B.xp[z]])) continue
      if (F.some(q => pool(q[0]))) continue
      const q = this.clone(p); q.genes.splice(k, 1); let w = null; try { this.simulate(q, k) } catch (e) { if (!(e instanceof Short)) throw e; w = e } if (!w) continue; const i = w.what
      if (w.kind === 'xp' && B.xp[i] > A.xp[i] + 1) set(['xp', i, B.xp[i]]); else if (w.kind === 'mxp' && B.mxp[i] > A.mxp[i] + 1) set(['mxp', i, B.mxp[i]]); else if (w.kind === 'item' && B.items[i] > A.items[i] + 1e-3) set(['have', i, B.items[i]]); else if (w.kind === 'marks' && B.marks[i] > A.marks[i] + 1e-3) set(['marks', i, B.marks[i]])
    } return p
  }
""")
r("const long = this.lengthy(p); if (long) this.shelf_ = 36;","const long = this.lengthy(p); p = this.avow(p); if (long) this.shelf_ = 36;")
r("    this.shelf_ = this.lengthy(best) ? 36 : 12\n","    this.shelf_ = this.lengthy(best) ? 36 : 12; best = this.avow(best)\n")
r("  grind(best, secs, more = {}, log = 0) {\n    const end = Date.now() + 1000 * secs,","  grind(best, secs, more = {}, log = 0) {\n    best = this.avow(best); const end = Date.now() + 1000 * secs,")
open(f,'w').write(s); f=sys.argv[1]+'/core.js'; s=open(f).read()
r("this.shelf_ = this.crumbs_ =","this.shelf_ = this.avowed_ = this.crumbs_ =")
open(f,'w').write(s); print('p73b',f)

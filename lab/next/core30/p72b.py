#!/usr/bin/env python3
"""p72b.py <core folder>: (after p72a) steps that make the same thing (Pig tablets from eight kinds of fish) come together right before the last of them, as long as nothing in between uses it; the same recipe twice becomes one step. For the player that is one line: further ones count a third of a change, and are no tiny steps of their own"""
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("else { if (!was || was.a !== x.a || was.c !== x.c) n++; was = x } return was ? n : n + 1 }","""else { if (!was || was.a !== x.a || was.c !== x.c) n += was && this.crafts(x) >= 0 && this.crafts(x) === this.crafts(was) ? 1 / 3 : 1; was = x } return was ? n : n + 1 }
  /* the thing that block x makes on purpose (tablets, potions), -1: none */
  crafts(x) { if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'have') return -1; const a = this.act(x.a); return a.kind === 'artisan' && a.out.length && a.out[0][0] === x.u[1] ? x.u[1] : -1 }""")
r("return d > 1 && d < 120 && !(w && w.k === 'do' && w.a === x.a && w.c === x.c) }","return d > 1 && d < 120 && !(w && w.k === 'do' && (w.a === x.a && w.c === x.c || this.crafts(x) >= 0 && this.crafts(x) === this.crafts(w))) }")
open(f,'w').write(s); f=sys.argv[1]+'/search.js'; s=open(f).read()
r("  /* steps of less than two minutes that save less than they count are left out","""  /* Steps that make the same thing (tablets of the same kind, from what is left of eight kinds of fish) come together, right before the last of them, as long as nothing in between uses it, and the same recipe twice becomes one step: for the player that is one line. The plan gets no longer */
  rally(p) {
    const turn = (g, k) => { const q = this.clone(p); q.genes = g; try { this.simulate(q, k, p.T + 2) } catch (e) { if (!(e instanceof Short)) throw e; return false } if (!(q.T <= p.T + 1) || this.score(q) > this.score(p) + 1e-6) return false; p = q; return true }, busy = k => p.genes[k].k !== 'do' || p.snap[k + 1][0] - p.snap[k][0] > 0.5
    for (let k = p.genes.length - 2; k >= 0; k--) {
      const G = p.genes, i = this.crafts(G[k]); if (i < 0) continue; let j = k + 1, far = false; while (j < G.length && this.crafts(G[j]) !== i && !(p.uses[j] && p.uses[j].includes(i))) far = busy(j++) || far; if (far && j < G.length && this.crafts(G[j]) === i) turn([...G.slice(0, k), ...G.slice(k + 1, j), G[k], ...G.slice(j)], k)
    }
    for (let k = 0; k < p.genes.length - 1; k++) {
      const G = p.genes, i = this.crafts(G[k]); if (i < 0) continue; let j = k + 1; while (j < G.length && this.crafts(G[j]) === i) j++; if (j < k + 2) continue; const m = new Map(), key = x => x.a + '|' + (x.c || 0); for (let b = k; b < j; b++) { const x = G[b], n = p.snap[b + 1][1].items[i] - p.snap[b][1].items[i], z = m.get(key(x)); if (z) z[1] += n; else m.set(key(x), [x, n]) }
      if (m.size < j - k) { let n = p.snap[k][1].items[i]; const l = [...m.values()].filter(z => z[1] > 1e-6).map(([x, d], b, l) => ({ ...x, u: ['have', i, b === l.length - 1 ? G[j - 1].u[2] : n += d] })); if (turn([...G.slice(0, k), ...l, ...G.slice(j)], k)) j = k + l.length } k = j - 1
    } return p
  }
  /* steps of less than two minutes that save less than they count are left out""")
r("  crumbly(p, secs = 0.5, past = this.crumbs_ ||= new WeakMap()) {\n    const end = Date.now() + 1000 * secs;","  crumbly(p, secs = 0.5, past = this.crumbs_ ||= new WeakMap()) {\n    const end = Date.now() + 1000 * secs; p = this.rally(p);")
open(f,'w').write(s); print('p72b',f)

#!/usr/bin/env python3
"""p55d.py <search.js>: `inarow`: the same action two or three times in a row with nothing but purchases in between becomes one step, all of that bought before it"""
import sys
f = sys.argv[1]; s = open(f).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (c, a[:90]); s = s.replace(a, b)
rep("return this.orderly(this.lastly(p), 0.4 * secs)\n    } finally", "return this.inarow(this.orderly(this.lastly(p), 0.4 * secs), 0.3 * secs)\n    } finally")
rep("""  /* The last step ends with what the goal asks for.""", """  /* The same action several times in a row with nothing but purchases in between (Assistant Cook to level 54, gloves, to level 56, gloves, to level 57): all of it is bought before the first of them if the GP are there, and one step is
     left. Never longer than before */
  inarow(p, secs = 0.3) {
    const end = Date.now() + 1000 * secs, no = this.inarow_ ||= new WeakSet(), way = x => JSON.stringify([x.a, x.c || 0, x.p, x.w, x.f, x.d, x.sd, x.b]); if (!(p.snap.length > p.genes.length)) return p
    for (let j = 0; j + 1 < p.genes.length && Date.now() < end;) {
      const g = p.genes, x = g[j]; let m = j + 1; if (x.k !== 'do' || x.a === 'AGI' || x.h || no.has(x)) { j++; continue } while (m < g.length && (g[m].k === 'glove' || g[m].k === 'slots' || g[m].k === 'buy')) m++; const y = g[m]
      if (!y || y.k !== 'do' || y.a !== x.a || y.h || way(x) !== way(y) || p.snap[j + 1][0] - p.snap[j][0] < 1 || p.snap[m + 1][0] - p.snap[m][0] < 1) { j++; continue }
      const q = this.clone(p); q.genes = [...g.slice(0, j), ...g.slice(j + 1, m), x.e && !y.e ? { ...y, e: 1 } : { ...y }, ...g.slice(m + 1)]; let ok = false; try { this.simulate(q, j, p.T + 1); ok = q.T <= p.T + 0.5 } catch (e) { if (!(e instanceof Short)) throw e }
      if (ok) p = q; else { no.add(x); j++ }
    }
    return p
  }
  /* The last step ends with what the goal asks for.""")
open(f, 'w').write(s)

# p84j: Denkfehler 44 (31.12.): after `whilst` had moved the Summoning training in front of the wait, some of its experience was missing at the end, and the repair trained it with the Merchant [Leprechaun] for 8 h: cheap by the prices, because herbs come with it, but nobody needed herbs there any more. Raw Whale [Octopus + Pig] trains twice as fast. `closing`: trainings that a repair has put in are tried with the actions that are quickest without what comes on the side
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('search.js')
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
r("if (this.repair(z, best.T - 60, w, 200) && this.score(z) < this.score(best) - 60) { best = z; on = true; break }      // (waits", "if (this.repair(z, best.T - 60, w, 200) && this.score(z) < this.score(best) - 60) { best = this.closing(z, new Set(g), end); on = true; break }      // (waits")
r("""  /* Step w waits for a herb that the next brew needs: other herbs""", """  /* Trainings over a quarter of an hour that were moved or put in by a repair (not in `had`): it goes by prices, where what comes on the side counts, but at the end of a plan often nobody needs that any more. The two actions that are quickest without it are tried */
  closing(p, had, end) {
    let best = p; const S = p.snap, L = p.genes.map((x, k) => [x, S[k + 1][0] - S[k][0]]).filter(([x, d]) => d > 900 && x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'xp' && !had.has(x)).sort((a, b) => b[1] - a[1]).slice(0, 3)
    for (const [x] of L) {
      const k = best.genes.indexOf(x); if (k < 0 || Date.now() >= end) continue; const st = best.snap[k][1], s = x.u[1], by = []; this.glance(best, k)
      for (const z of this.src(st, 'xp', s) || []) { const a = z[0], c = z[3] || 0; if (a.key === x.a && c === (x.c || 0) || !z[2].every(q => q[0] === 2 || this.has(st, q))) continue; const r = this.rec(st, a, c, this.gearFor(st, a, c, x.u)), v = r ? this.xpr(a, r, s) : 0; if (!(v > 0)) continue; let t = 1; for (const n of r.neg) t -= r.iq[n] * Math.max(0, Math.min(1e6, this.ci[r.it[n]])); by.push([t / v, z]) }
      by.sort((a, b) => a[0] - b[0]); for (const [, z] of by.slice(0, 2)) { if (Date.now() >= end) break; const q = this.clone(best); q.genes[k] = this.do(z, x.u.slice()); if (this.repair(q, best.T - 60, k, 120) && this.score(q) < this.score(best) - 60) { best = q; break } }
    } return best
  }
  /* Step w waits for a herb that the next brew needs: other herbs""")
wr('search.js', s)

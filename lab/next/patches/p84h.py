# p84h: Denkfehler 43 (31.12.): Herblore 70, cut after 5 h: 390 Poraxx were missing for the last brew, and the plan waited 2.6 h for them at the Merchant, with 3'000 Sourweed and 1'600 Pigtayle in the bank that nobody uses. `dregs`: what no later step needs is brewed instead of waiting (0.05 s a try), in `whilst`
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('search.js')
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
r("""        } if (on || Date.now() >= end) break
      }
    } return best
  }
""", """        } if (on || Date.now() >= end) break
      } for (const w of W) { if (on || Date.now() >= end) break; const z = this.dregs(q, w, end); if (z) { best = z; on = true } }
    } return best
  }
  /* Step w waits for a herb that the next brew needs: other herbs that lie in the bank and no later step uses are brewed first, for a part of the time that it waits. The plots go on meanwhile, and the brew behind has less to do. null: not shorter */
  dregs(p, w, end) {
    const H = this.brewer, g = p.genes, S = p.snap, x = g[w], i = x.u[0] === 'have' ? x.u[1] : -1, A = S[w][1], D = S[w + 1][0] - S[w][0]; if (i < 0) return null
    const k = g.findIndex((y, n) => n > w && y.k === 'do' && y.a !== 'AGI' && y.u[0] === 'xp' && y.u[1] === H && this.herbOf(this.act(y.a)) === i); if (k < 0) return null; const top = g[k].u[2]
    const spare = j => { let q = A.items[j]; for (let n = w + 1; n < S.length && q > 0; n++) if (S[n][1].items[j] < q) q = S[n][1].items[j]; return q }, by = new Map(); this.glance(p, w)
    for (const z of this.src(A, 'xp', H) || []) { const a = z[0], j = this.herbOf(a); if (j < 0 || j === i || !z[2].every(q => q[0] === 2 || this.has(A, q))) continue; const q = by.get(j), h = q ? q.h : spare(j); if (!(h > 20)) { by.set(j, { h: 0 }); continue } const r = this.rec(A, a, z[3] || 0, this.gearFor(A, a, z[3] || 0, ['xp', H, top])); if (!r || !(r.xp > 0)) continue; const u = -this.item(r, j); if (!(u > 0)) continue; let c = 1; for (const n of r.neg) if (r.it[n] !== j) c -= r.iq[n] * Math.max(0, Math.min(1e6, this.ci[r.it[n]])); c /= r.xp; if (!q || !(q.c <= c)) by.set(j, { z, h, c, v: r.xp, t: h / u }) }      // c: seconds for a point of experience, with what else goes into it
    const L = [...by.values()].filter(q => q.t > 30).sort((a, b) => a.c - b.c); if (!L.length) return null; let best = null, was = 0
    for (const f of [0.3, 0.6, 0.15, 0.9]) {
      if (Date.now() >= end || !best && f === 0.9) break
      let left = f * D, X = A.xp[H]; const l = []; for (const q of L) { if (!(left > 30)) break; const t = Math.min(q.t, left / (q.c * q.v)); left -= t * q.c * q.v; X += t * q.v; l.push(this.do(q.z, ['xp', H, Math.min(X, top - 1)])); if (X >= top - 1) break }
      if (!l.length) break; if (X <= was + 1 && f > 0.3) continue; was = Math.max(was, X); const z = this.clone(p); z.genes = [...g.slice(0, w), ...l, ...g.slice(w + 1)]; if (this.repair(z, (best || p).T - 60, w, 200) && this.score(z) < this.score(best || p) - 60) best = z      // (more than all that lies there does not go)
    } return best
  }
""")
wr('search.js', s)

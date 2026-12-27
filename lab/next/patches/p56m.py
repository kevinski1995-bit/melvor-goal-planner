#!/usr/bin/env python3
"""p56m: js55l -> js55m. tarry: a training step waits for the material that a later step leaves over (Firemaking for the Yew Logs of Woodcutting, Cooking for the fish of Fishing and of thieving)"""
import sys, shutil, os
S, D = '/tmp/m17/js55l', '/tmp/m17/js55m'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('search.js', "  /* A cape, or a tool with a level, helps only once its level is reached, and no other kind of work looks at it before that.", """  /* The same with material that is only there later: Firemaking to level 70 with Teak that was cut for it, and a hundred hours later Woodcutting leaves thousands of Yew Logs that burn faster; Cooking with fish that were caught for it, and
     the thief brings 5'000 Raw Crab afterwards (full version test of 27.12.). The last part of such a training waits until the material lies there and nobody else asks for it. What was gathered for it gets as much less. Who needs the level
     or what is made earlier than that asks for it again (repair), and then it only stays when it is shorter all the same */
  tarry(p, secs = 3, stat = this.tarried_ = { from: p.T, tried: 0, ok: 0, hoped: 0 }) {
    const end = Date.now() + 1000 * secs, no = this.tarry_ ||= new WeakMap(); if (!(p.snap.length > p.genes.length)) return p
    for (let turn = 0; turn < 12 && Date.now() < end; turn++) {
      const g = p.genes, N = g.length, S = p.snap, E = S[N][1], G = this.goal.xp.map(z => z[0]), least = Math.max(600, 1e-3 * p.T), lows = new Map(), cand = [], dur = k => S[k + 1][0] - S[k][0]; if (this.pr_?.p !== p) this.costs(p, 0)
      const low = i => { let A = lows.get(i); if (!A) { A = new Float64Array(N + 1); let q = 0; for (const [j, n] of this.goal.items) if (j === i) q = n; for (let n = N, m = Infinity; n >= 0; n--) A[n] = m = Math.min(m, S[n][1].items[i] - q); lows.set(i, A) } return A }, memo = new Map()      // what of it nobody uses from each point on
      const dug = (i, n) => { let c = memo.get(i); if (c !== undefined) return c; memo.set(i, 0); this.costof(p, i); const by = p.cost_.by.get(i); if (!by) return 0; let t = 0, m = 0; for (const j of by) { const a = S[j][1], b = S[j + 1][1]; m += b.items[i] - a.items[i]; t += dur(j); for (const y of G) if (b.xp[y] > a.xp[y]) t -= (b.xp[y] - a.xp[y]) * this.xprice(p, j, y); if (n < 4) for (const h of p.uses[j] || []) if (h !== i && a.items[h] - b.items[h] > 1e-6) t += (a.items[h] - b.items[h]) * dug(h, n + 1) } memo.set(i, c = m > 0 ? Math.max(0, t / m) : 0); return c }      // seconds a piece took (see leavings)
      g.forEach((x, k) => {
        if (x.k !== 'do' || x.a === 'AGI' || !this.T.tiers[x.a] || x.f >= 0 || !(dur(k) > least)) return; const [w, s] = this.aim(x.u); if (w !== 'xp' || !G.includes(s)) return; const A = S[k][1], B = S[k + 1][1], a = this.tier(A, x.a); if (!a || a.kind === 'combat' || a.kind === 'course' || a.skill !== s || !(a.inp && a.inp.length)) return
        const dx = B.xp[s] - A.xp[s]; if (!(dx > 1)) return; const own = []; let cost = dur(k); for (const i of p.uses[k] || []) { const q = A.items[i] - B.items[i]; if (!(q > 0.5)) continue; const c = dug(i, 0); if (c > 0) { own.push([i, q]); cost += q * c } }
        const seen = new Set(), was = no.get(x); for (const z of this.src_.xp.get(s) || []) {
          const b = z[0], c = z[3] || 0; if (b.kind === 'combat' || b.kind === 'course' || !(b.inp && b.inp.length) || seen.has(b.key + c)) continue; seen.add(b.key + c); const x1 = Math.max(A.xp[s], b.level > 1 ? this.X(b.level) + 1e-3 : 0); if (!(B.xp[s] > x1 + 0.03 * dx)) continue; if (was && Math.abs(was.get(b.key + c) - p.T) < 60) continue
          let some = false; for (const [i] of b.inp) if (low(i)[N] > low(i)[k + 1] + 20) some = true; if (!some) continue      // (what lies there already is the matter of leavings)
          const st = E, r = z[2].every(q => this.has(st, q)) ? this.rec(st, b, c, this.gearFor(st, b, c, x.u)) : null, v = r ? this.xpr(b, r, s) : 0; if (!(v > 0)) continue; let t = (B.xp[s] - x1) / v, paid = 0; const uses = []; for (const n of r.neg) { if (n === r.fd) continue; const i = r.it[n], q = -r.iq[n], h = low(i)[N]; if (h > 0.05 * q * t) { t = Math.min(t, 0.97 * h / q); uses.push([i, q]) } else paid += q * this.each_(i) } if (!uses.length) continue
          const f = v * t / dx, hope = f * cost - t * (1 + paid); if (!(f > 0.03) || !(hope > Math.max(120, 2e-4 * p.T))) continue; let m = k + 1; while (m < N && !uses.every(([i, q]) => low(i)[m] >= q * t)) m++; cand.push({ hope, k, x, b, c, f, m, own, end: B.xp[s], dx, s })
        }
      }); if (!cand.length) break; cand.sort((a, b) => b.hope - a.hope); let won = false; stat.hoped = Math.max(stat.hoped, cand[0].hope)
      for (const { hope, k, x, b, c, f, m, own, end: xe, dx, s } of cand.slice(0, 5)) {
        if (Date.now() > end) break; const h = g.slice(), y = { k: 'do', a: b.key, c, p: 1, u: ['xp', s, xe] }, q = this.clone(p); let from = k; h.splice(m, 0, y)      // (from behind to the front: the places before it stay)
        h[k] = f > 0.97 ? null : { ...x, u: ['xp', s, xe - f * dx] }; for (const [i, n] of own) { let w = 0.98 * Math.min(1, f) * n; for (let j = k - 1; j >= 0 && w > 1e-6; j--) { const z = h[j]; if (!z || z.k !== 'do' || z.u[0] !== 'have' || z.u[1] !== i) continue; const e = Math.min(w, S[j + 1][1].items[i] - S[j][1].items[i]); if (!(e > 0)) continue; w -= e; from = j; for (let n = j; n < k; n++) { const y = h[n]; if (y && y.k === 'do' && y.u[0] === 'have' && y.u[1] === i) h[n] = { ...y, u: ['have', i, Math.max(1e-3, y.u[2] - e), ...y.u.slice(3)] } } if (e >= 0.98 * (S[j + 1][1].items[i] - S[j][1].items[i])) h[j] = null } }
        q.genes = h.filter(z => z); stat.tried++; const slims = this.slims, leash = this.leash; let ok = false; this.slims = false; this.leash = 0; try { ok = this.repair(q, p.T + 0.3 * hope, from, 60) } finally { this.slims = slims; this.leash = leash }
        let z = q; if (ok && q.T > p.T - 0.3 * hope) z = this.excess(q, Math.min(1, Math.max(0.2, (end - Date.now()) / 1000))); stat.log && stat.log(ok ? z.T : 0, { hope, k, b: b.key, f, m }, q, p); if (ok && z.T < p.T - 1) { p = z; stat.ok++; won = true; break } const M = no.get(x) || new Map(); M.set(b.key + c, p.T); no.set(x, M)
      } if (!won) break
    } stat.to = p.T; return p
  }
  /* A cape, or a tool with a level, helps only once its level is reached, and no other kind of work looks at it before that.""")
print('js55m ok')

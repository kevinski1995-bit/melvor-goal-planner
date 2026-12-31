#!/usr/bin/env python3
"""p77a.py <core folder>: curb: more experience for Summoning at the end than the goal asks for: fewer tablets where they cost the most, or less of a money step that was there for its tablets. As part of excess (after every great change) and right after tablets were put into a step (harness): new tablets take the place of the dearest there were, instead of looking like a loss"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("if (!(p.T < T0 - 30)) break } stat.to = p.T; return p\n  }\n","if (!(p.T < T0 - 30)) break } stat.to = p.T; return this.curbs_ ? p : this.curb(p, Math.max(0.3, (end - Date.now()) / 1000))\n  }\n")
r("  /* More experience of skill s at the end of plan p than the goal asks for: the steps that are there for it get shorter","""  /* More experience for Summoning at the end of plan p than the goal asks for, though nothing trains it on purpose: fewer tablets in one of the long steps (it goes on without them), or less of a step for money that has tablets, first where that saves the most (what the tablets cost, the time less the
     GP it brings). So tablets that were put into another step take the place of the dearest ones there were. The experience that recipes later on ask for stays. Returns the best plan */
  curb(p, secs = 1, limit = 1.03) {
    const SM = this.SUM, top = this.gXp[SM], end = Date.now() + 1000 * secs, over = q => q.snap[q.genes.length][1].xp[SM] - top; if (SM < 0 || !(top > 0) || !(p.snap.length > p.genes.length) || !(over(p) > 0.003 * top)) return p; const no = new Set(), was = this.curbs_, bold = this.bold; this.curbs_ = true; this.bold = false; let seen = false; try { for (let r = 0; r < 6 && Date.now() < end; r++) {
      const N = p.genes.length, S = p.snap, g = p.genes, n = over(p), need = new Float64Array(N + 1), L = []; if (!(n > 0.003 * top)) break; for (let k = N - 1, m = 0; k >= 0; k--) { const x = g[k]; if (x.k === 'do' && x.a !== 'AGI' && S[k + 1][0] - S[k][0] > 1) { const a = this.act(x.a); if (a.skill === SM) for (const z of a.reqs || []) if (z[0] === 0 && z[1] === SM) m = Math.max(m, z[2]) } need[k] = m }
      for (let k = 0; k < N; k++) {
        const x = g[k], D = S[k + 1][0] - S[k][0]; if (x.k !== 'do' || x.a === 'AGI' || !(D > 600) || no.has(x)) continue; const a = this.act(x.a), c = a.combos && a.combos[x.c || 0]; if (a.kind === 'combat' || a.skill === SM || !c || !c.tabs.length || this.bare(p, k) >= 0) continue; const made = S[k + 1][1].xp[SM] - S[k][1].xp[SM]; if (!(made > 1000)) continue; let slack = n; for (let j = k + 1; j < N; j++) if (need[j] > 0) slack = Math.min(slack, S[j][1].xp[SM] - need[j]); if (!(slack > 1000)) continue
        const f = Math.min(1, slack / made), used = c.tabs.map(z => [z[0], S[k][1].items[z[0]] - S[k + 1][1].items[z[0]]]).filter(z => z[1] > 1), money = x.h || x.u[0] === 'gp' || x.u[0] === 'sec' && x.u[1] === 1; this.glance(p, k); seen = true; const cost = this.costs(p, k); let save = 0; for (const [i, q] of used) save += f * q * this.price_(p, cost, i, q); if (used.length) L.push([save, k, f, false, used]); if (money) L.push([save + f * (D - (this.funds(S[k + 1][1]) - this.funds(S[k][1])) * cost.gp), k, f, true, used])
      }
      L.sort((a, b) => b[0] - a[0]); let won = null; for (const [w, k, f, brief, used] of L.slice(0, 3)) {
        if (Date.now() > end || !(w > 0)) break; const x = g[k], G = g.slice(); let k0 = k; if (brief) G[k] = f > 0.99 ? null : { ...x, u: x.u[0] === 'gp' ? ['gp', x.u[1], this.funds(S[k][1]) + (1 - f) * (this.funds(S[k + 1][1]) - this.funds(S[k][1]))] : x.u[0] === 'sec' ? [...x.u.slice(0, 2), x.u[2] * (1 - f), ...x.u.slice(3)] : ['sec', 1, (1 - f) * (S[k + 1][0] - S[k][0])] }; else G[k] = { ...x, e: 1 }
        for (const [i, m] of used) { let d = f * m; for (let j = k - 1; j >= 0 && d > 1; j--) { const y = G[j]; if (!y || y.k !== 'do' || y.u[0] !== 'have' || y.u[1] !== i) continue; const got = S[j + 1][1].items[i] - S[j][1].items[i], t = Math.min(d, got); if (!(t > 0)) continue; d -= t; k0 = Math.min(k0, j); G[j] = t > got - 1 ? null : { ...y, u: ['have', i, y.u[2] - t, ...y.u.slice(3)] } } }
        const q = this.clone(p); q.genes = G.filter(y => y); no.add(x); if (!this.repair(q, limit * p.T, k0, 120)) continue; let y = this.excess(q, 0.4); if (this.score(y) >= this.score(p)) y = this.vend(y, 0.4); if (this.score(y) < this.score(p) - 1e-6) { won = y; break }
      } if (!won) { if (!L.some(z => z[0] > 0 && !no.has(g[z[1]]))) break; continue } p = won
    } } finally { this.curbs_ = was; this.bold = bold; if (seen) this.look(p) } return p
  }
  /* More experience of skill s at the end of plan p than the goal asks for: the steps that are there for it get shorter""")
r("if (ok && room) q = this.lessen(q) || q; if (ok && this.blended(x, c))","if (ok && room) { q = this.lessen(q) || q; if (q.T < 1.04 * p.T) q = this.curb(q, 0.4) } if (ok && this.blended(x, c))")
open(f,'w').write(s)
f=sys.argv[1]+'/core.js'; s=open(f).read(); i=s.index('this.bided_'); s=s[:i]+'this.curbs_ = '+s[i:]; open(f,'w').write(s); print('p77a',f)

#!/usr/bin/env python3
"""p56l: js55k -> js55l. rowed: what goes in front of the packs is counted from before they were paid (endless loop); betimes for every purchase that helps an earlier step; gather both ways; groom looks at everything anew now and then"""
import sys, shutil, os
S, D = '/tmp/m17/js55k', '/tmp/m17/js55l'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
# (a) the packs may be paid with that very thing
r('planner.js', "const row = g.splice(j, at - j); g.splice(n - row.length, 0, ...row); return Math.min(k, j)",
  """const a = pl.snap[j], b = pl.snap[at]; if (a && b) for (let m = at; m < n; m++) if (g[m].k === 'do' && g[m].u[0] === 'have') { const i = g[m].u[1], q = a[1].items[i] - b[1].items[i]; if (q > 1e-6) g[m] = { ...g[m], u: ['have', i, g[m].u[2] + q, ...g[m].u.slice(3)] } }      // (the packs may have been paid with the same thing: raw fish that is sold. Counted from before that, or it would be missing again and again)
    const row = g.splice(j, at - j); g.splice(n - row.length, 0, ...row); return Math.min(k, j)""")
# (b) betimes for every purchase
t = open(D + '/search.js').read(); a = t.index("  /* An axe, a rod and a pickaxe as soon as there is money for them"); b = t.index("  /* A step that ends with a thing that no later step uses"); assert a < b
t = t[:a] + """  /* An axe, a rod and a pickaxe as soon as there is money for them, also in the middle of a step, and the work goes on with the better tool (the player's rule; for a cheap tool it is a matter of seconds). Any other purchase (a star, an obstacle, a
     cooking fire) at the latest right before the first long step that it helps, together with the small steps that are only there for it. What did not go is tried again as soon as its place in the plan or the plan has changed */
  betimes(p, secs = 0.4) {
    const end = Date.now() + 1000 * secs, B = this.T.boosts, M = this.prompted_ ||= new WeakMap(), stat = this.betimes_ ||= { tried: 0, ok: 0, s: 0 }, slims = this.slims; if (!(p.snap.length > p.genes.length)) return p
    const of = this.tooled_ ||= B.map(b => { const m = b.kind === 'shop' && /_(Axe|Pickaxe|Fishing_Rod)$/.exec(b.key); return m ? this.T.skills.findIndex(z => z.endsWith(m[1] === 'Axe' ? ':Woodcutting' : m[1] === 'Pickaxe' ? ':Mining' : ':Fishing')) : -1 })
    this.slims = false; try {
      for (let k = 1; k < p.genes.length && Date.now() < end; k++) {
        const x = p.genes[k]; if (x.k !== 'buy' || B[x.g].kind === 'auto') continue; const g = x.g, S = p.snap, b = B[g], cost = b.gp, R = b.reqs, s = of[g], long = j => S[j + 1][0] - S[j][0], works = y => { if (y.k !== 'do') return false; const a = this.act(y.a); return s >= 0 ? a.skill === s : !!a.boost && this.boostList(a).includes(g) }
        const may = st => st.gp >= cost && b.cost.every(([i, q]) => st.items[i] >= q) && R.every(q => this.has(st, q)) && b.anc.every(a => this.has(st, [4, a])); let m = k; while (m > 0 && may(S[m - 1][1])) m--
        const was = M.get(x); if (was && was[0] === p.genes[m] && was[1] === p.genes[k - 1] && Math.abs(was[2] - p.T) < 60) continue; M.set(x, [p.genes[m], p.genes[k - 1], p.T]); const tries = [], y = m > 0 ? p.genes[m - 1] : null, less = (l, j) => { for (; j < k; j++) if (l[j].k === 'do' && l[j].u[0] === 'gp') l[j] = { ...l[j], u: ['gp', 0, Math.max(0, l[j].u[2] - cost), ...l[j].u.slice(3)] }; return l }, rest = p.genes.slice(); rest.splice(k, 1)
        if (s >= 0 && y && works(y) && y.u[0] !== 'goal') {      // in the middle of the step before: at the price, or at the level it asks for
          const a = S[m - 1][1], c = S[m][1], lev = R.find(q => q[0] === 0 && q[1] === s && a.xp[s] < q[2]), f = lev ? (lev[2] - a.xp[s]) / Math.max(1, c.xp[s] - a.xp[s]) : 0; let split = null
          if (y.u[0] === 'gp') { const u = Math.max(1.0002 * cost, a.gp + 1.02 * f * (c.gp - a.gp)); if (u < 0.97 * y.u[2] && u > a.gp) split = [{ ...y, u: ['gp', 0, u] }, x, { ...y, u: ['gp', 0, y.u[2] - cost] }] } else if (lev && f < 0.97 && a.gp >= cost) split = [{ ...y, u: ['xp', s, lev[2] + 0.001] }, x, y]
          if (split) { const l = less(rest.slice(), m); l.splice(m - 1, 1, ...split); tries.push([l, m - 1]) }
        }
        let j = m; while (j < k && !(works(p.genes[j]) && long(j) > 5)) j++; const put = i => { const l = less(rest.slice(), i); l.splice(i, 0, x); tries.push([l, i]) }
        if (j < k) { let t = 0; for (let i = j; i < k; i++) if (works(p.genes[i])) t += long(i); if (s >= 0) put(m); if (t > (s >= 0 ? 5 : 60) && (s < 0 || j > m)) put(j) }
        else if (s < 0) {      // it could not be paid earlier: with what is there for it only (logs, a level), if that takes much less time than the purchase would have helped
          let i = 0; while (i < k && !(works(p.genes[i]) && long(i) > 60)) i++; if (i < k) {
            let t = 0, own = 0; const near = new Set(); for (let n = k - 1; n > i; n--) { const z = p.genes[n], a = S[n][1]; if (z.k === 'buy' && b.anc.includes(z.g) || z.k === 'do' && (z.u[0] === 'have' && b.cost.some(([c, q]) => c === z.u[1] && a.items[c] < q) || z.u[0] === 'xp' && R.some(q => q[0] === 0 && q[1] === z.u[1] && a.xp[q[1]] < q[2] && z.u[2] < 1.02 * q[2] + 1))) { near.add(z); own += long(n) } else if (works(z)) t += long(n) } if (works(p.genes[i])) t += long(i)
            if (t > 60 && own < 0.1 * t && S[i][1].gp >= cost) { const l = p.genes.filter((z, n) => n < i || n !== k && !near.has(z)); l.splice(i, 0, ...p.genes.filter(z => near.has(z)), x); tries.push([l, i]) }
          }
        }
        for (const [l, from] of tries) { const q = this.clone(p), T0 = p.T; q.genes = l; stat.tried++; if (this.repair(q, p.T + 0.5, from, 3)) { p = q; stat.ok++; stat.s += T0 - q.T; k = Math.max(0, from); break } }
      }
    } finally { this.slims = slims } return p
  }
""" + t[b:]
open(D + '/search.js', 'w').write(t)
# (c) gather: all of it at the first of the two, else all of it at the second
r('search.js', "if (this.repair(q, p.T + 2 * mite, k, 8) && q.T + mite * q.genes.length < p.T + mite * p.genes.length - 1e-3) { p = q; stat.ok++; k--; break } M.set(x, (M.get(x) || new WeakSet()).add(y))",
  """const well = q => this.repair(q, p.T + 2 * mite, k, 8) && q.T + mite * q.genes.length < p.T + mite * p.genes.length - 1e-3; if (well(q)) { p = q; stat.ok++; k--; break }
        const z = this.clone(p); z.genes = p.genes.filter(z => z !== x); stat.tried++; if (well(z)) { p = z; stat.ok++; stat.late = (stat.late || 0) + 1; k--; break } M.set(x, (M.get(x) || new WeakSet()).add(y))""")
# (d) groom: everything once more, now and then (at most a twentieth of the time) and for the plan that stays
r('search.js', "    if (!(p.snap.length > p.genes.length)) return p; const S = this.groomed_ ||= { lazes: new WeakSet(), twins: new WeakMap() }, was = [this.lazes, this.twins_, this.due], t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000",
  "    if (!(p.snap.length > p.genes.length)) return p; const t0 = Date.now(), F = this.afresh_, anew = !F || secs >= 4 || t0 - F[0] > 20 * F[1]; if (anew) for (const n of ['groomed_', 'prompted_', 'purposed_', 'useful_', 'quickly_', 'parts_', 'stays_', 'inarow_', 'starred_', 'wasted_']) this[n] = undefined      // (what did not go in the plan of a minute ago may go in this one)\n    const S = this.groomed_ ||= { lazes: new WeakSet(), twins: new WeakMap() }, was = [this.lazes, this.twins_, this.due], left = () => secs - (Date.now() - t0) / 1000")
r('search.js', "    } finally { [this.lazes, this.twins_, this.due] = was }\n  }\n  /* Stardust falls", "    } finally { [this.lazes, this.twins_, this.due] = was; if (anew) this.afresh_ = [t0, Math.max(100, Date.now() - t0)] }\n  }\n  /* Stardust falls")
print('js55l ok')

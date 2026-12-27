#!/usr/bin/env python3
"""p56o: js55n -> js55o. ownwares: the tablets for a long step are made of what the step brings itself (Ent of its logs, Octopus of its fish, Mole of its ore): first part without them, tablets, the rest with them"""
import sys, shutil, os
S, D = '/tmp/m17/js55n', '/tmp/m17/js55o'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('search.js', "  /* Summoning is best trained by the way: every tablet", """  /* Block k with variant c, whose tablets are made of what the block brings itself: Ent of its own logs, Octopus of its own fish, Mole of its own ore. What it brings is only sold otherwise, while twenty thousand tablets out of the bank ask for
     six hours of Magic Logs first. So it begins as before until there is enough of it, then the tablets are made, and the rest goes on with them: as long as they are of use (room: how much Summoning the plan still trains on purpose).
     The blocks for the place of block k, null: nothing like that */
  ownwares(p, k, c) {
    const T = this.T, SM = this.SUM, x = p.genes[k], [t0, st] = p.snap[k], D = p.snap[k + 1][0] - t0, u = x.u, a = this.act(x.a); if (!(D > 1800) || !['xp', 'have', 'gp'].includes(u[0]) || a.kind === 'combat' || !a.combos || !a.combos[c]) return null
    const a0 = this.held(st, u), r0 = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, u)), r1 = this.rec(st, a, c, this.gearFor(st, a, c, u)); if (!r0 || !r1 || !(u[2] > a0)) return null; const v = this.worth(a, r1, u) / this.worth(a, r0, u); if (!(v > 0.5)) return null
    const made = []; for (const n of r1.neg) {
      const t = r1.it[n], f = this.tabOf.indexOf(t), use = -r1.iq[n]; if (f < 0 || !(use > 0) || a.combos[x.c || 0].tabs.some(z => z[0] === t)) continue; let b = null
      for (const z of T.acts) { if (z.skill !== SM || z.kind !== 'artisan' || !z.out.length || z.out[0][0] !== t || !z.inp) continue; const own = z.inp.map(y => y[0]).find(i => this.item(r0, i) > 0); if (own === undefined) continue; const rb = this.at(this.ctx(st, z, 0, []), st), q = this.item(rb, t), m = -this.item(rb, own); if (!(q > 0) || !(m > 0)) continue; const w = m / q * use / this.item(r0, own); if (!b || w < b[0]) b = [w, z, own] }      // w: seconds of the block as it is for the tablets of one second with them
      if (b) made.push([t, use, ...b]) }
    if (!made.length) return null; const W = made.reduce((s, z) => s + z[2], 0); let d2 = D / (v + W); const gain = this.xpr(a, r1, SM) - this.xpr(a, r0, SM), room = (this.costs(p, k).room.get(SM) || 0) * 1.05; if (gain > 0 && room > 0 && !this.worth_) d2 = Math.min(d2, room / gain); if (!(d2 > 900)) return null      // (D - v * d2 seconds as before bring the material for d2 seconds with the tablets, v: how much quicker the step is with them)
    const f = 1 - v * d2 / D; if (!(f > 0.01)) return null
    return [{ ...x, u: [...u.slice(0, 2), a0 + f * (u[2] - a0), ...u.slice(3)] }, ...made.map(([t, use, , z]) => ({ k: 'do', a: z.key, c: 0, p: 1, u: ['have', t, Math.ceil(1.02 * use * d2)] })), { ...x, c, e: undefined }]
  }
  /* Summoning is best trained by the way: every tablet""")
r('search.js', "q = this.clone(p); no.get(x).add(c); q.genes[k] = { ...x, c, e: undefined }; no.set(q.genes[k], no.get(x)); if (this.repair(q, p.T, k, 60) && this.score(q) < this.score(p) - 1e-6) p = q\n", "M = no.get(x); M.add(c); let won = null; for (const l of [this.ownwares(p, k, c), [{ ...x, c, e: undefined }]]) { if (!l) continue; const q = this.clone(p); q.genes.splice(k, 1, ...l); for (const y of l) if (y.a === x.a) no.set(y, new Set(M)); if (this.repair(q, (won || p).T, k, 60) && this.score(q) < this.score(won || p) - 1e-6) won = q } if (won) p = won\n")
print('js55o ok')

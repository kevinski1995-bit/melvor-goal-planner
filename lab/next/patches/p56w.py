#!/usr/bin/env python3
"""p56w: js55v -> js55w. sprees: the gloves of a variant stand in `use` (gl: 1), not in `gear`"""
import sys, shutil, os
S, D = '/tmp/m17/js55v', '/tmp/m17/js55w'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('search.js', "return !!c && [...no].some(x => x.k === 'glove' && (c.gear || []).includes(x.i))", "return !!c && !!c.gl && [...no].some(x => x.k === 'glove' && (c.use || []).includes(x.i))")

p = D + '/search.js'; t = open(p).read(); i = t.index("  /* A plan made for somebody else, or from a time when other steps stood before it"); j = t.index("  /* Blocks for money stand in a row with what they pay for, and none of them can be left out alone:")
t = t[:i] + """  /* What the other actions for the same end would cost in place of block k, dearest saving first: [seconds saved, action, variant]. All in all: the time, the materials, and less what comes out on the side (GP, and experience that later steps train for) */
  instead(p, k) {
    const T = this.T, x = p.genes[k], u = x.u, m = this.meant(u), money = this.earns(u), w = money ? ['gp', 0, 0] : u[0] === 'have' || u[0] === 'xp' ? u : m[0] === 'have' || m[0] === 'xp' ? m : null, a = this.act(x.a), l = []; if (!w || a.kind === 'combat') return l
    const s = p.snap[k][1], e = p.snap[p.genes.length][1], D = p.snap[k + 1][0] - p.snap[k][0], was = this.tariff_; this.quote(s, Infinity, 0.25); if (this.tariffs_[0] !== was) { this.tariff_ = this.tariffs_[0]; this.pr_ = null } const cost = this.costs(p, k), own = w[0] === 'xp' ? w[1] : -1, use = (b, r) => w[0] === 'gp' ? this.value(r) : own >= 0 ? this.xpr(b, r, own) : this.item(r, w[1]) + (b.perfect >= 0 && w[1] === b.out[0][0] ? this.item(r, b.perfect) : 0)
    const side = (r, b, t) => { const m = this.sides(r, t, own); if (b.skill !== own && r.xp > 0) m.set(b.skill, (m.get(b.skill) || 0) + r.xp * t); return m }
    let v0 = 0; const one = (b, c) => { const r = this.at(this.ctx(s, b, c, this.gearFor(s, b, c, w)), s); if (!r) return null; const v = use(b, r); if (!(v > 0)) return null; const t = v0 > 0 ? D * v0 / v : D; let f = 1 + (r.need > 0 ? r.need * this.cf : 0); for (const z of r.neg) if (z !== r.fd) f += -r.iq[z] * this.price_(p, cost, r.it[z], -r.iq[z] * t); if (!money) { f -= r.gp * cost.gp; for (let z = 0; z < r.n; z++) if (r.iq[z] > 0 && r.it[z] !== w[1]) f -= r.iq[z] * this.sell[r.it[z]] * cost.gp } return [v, f, r] }
    const z0 = one(this.tier(s, x.a), x.c || 0); if (!z0) return l; v0 = z0[0]; const had = side(z0[2], a, D), c0 = D * z0[1] - this.gainBy(cost, cost.xp, had, had), seen = new Set([x.a]), name = a.combos ? a.combos[x.c || 0].name : ''
    for (const b of T.acts) {
      if (!b.key || !T.tiers[b.key] || seen.has(b.key) || b.kind === 'combat' || own >= 0 && b.skill !== own) continue; seen.add(b.key); const q = this.tier(s, b.key); if (!q || !q.reqs.every(z => z[0] === 2 || this.has(s, z))) continue
      const same = name && q.combos ? q.combos.findIndex(c => c.name === name) : -1; let best = null; for (const c of same > 0 ? [0, same] : [0]) { const z = one(q, c); if (!z) continue; const t = D * z0[0] / z[0], n = t * z[1] - this.gainBy(cost, cost.xp, side(z[2], q, t), had) + this.ulock(s, q.reqs.filter(y => y[0] === 2)); if (n < 1e15 && !(best && best[0] >= c0 - n)) best = [c0 - n, b.key, c] } if (best) l.push(best)
    } return l.sort((y, z) => z[0] - y[0])
  }
  /* A plan made for somebody else, or from a time when other steps stood before it, still does what was best then (nine hours of Raw Blowfish for a Message in a Bottle, at Fishing 73, where Raw Fanfish brings experience and GP besides). So every long step once more,
     with the other actions that serve the same end best at that moment, the ones with the most to gain first. vain: the pairs of step and action that did not help */
  assay(p, secs, vain = new WeakMap()) {
    const end = Date.now() + 1000 * secs, leash = this.leash, least = Math.max(300, 0.0003 * p.T), dur = k => p.snap[k + 1][0] - p.snap[k][0]; this.leash = 0; try { while (Date.now() < end) {
      const O = p.genes.map((x, k) => k).filter(k => { const x = p.genes[k]; return x.k === 'do' && x.a !== 'AGI' && !vain.has(x) && dur(k) > least }).sort((a, b) => dur(b) - dur(a)).slice(0, 24).sort((a, b) => a - b), L = []; if (!O.length) break
      for (const k of O) { if (Date.now() > end) break; const x = p.genes[k], D = dur(k); vain.set(x, 1); for (const [n, key, c] of this.instead(p, k).slice(0, 4)) if (n > -0.05 * D) L.push([n, x, key, c]) } L.sort((a, b) => b[0] - a[0])
      for (const [, x, key, c] of L) {
        if (Date.now() > end) break; const k = p.genes.indexOf(x); if (k < 0) continue; const { e, sd, b, f, ...y } = x, q = this.clone(p), z = { ...y, a: key, c }; q.genes = p.genes.slice(); q.genes[k] = z; this.quote(p.snap[k][1], Infinity, 0.25); if (this.repair(q, p.T - 1, k, 15) && this.score(q) < this.score(p) - 1) { p = q; for (const y of p.genes) if (y === z) vain.set(y, 1) }
      }
    } } finally { this.leash = leash; this.look(p) } return p
  }
""" + t[j:]; open(p, 'w').write(t)
print('js55w ok')

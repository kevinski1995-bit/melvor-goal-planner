#!/usr/bin/env python3
"""p56v: js55u -> js55v. assay: every long step of a long plan, with each other action that serves the same end about as fast in the state of that moment"""
import sys, shutil, os
S, D = '/tmp/m17/js55u', '/tmp/m17/js55v'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
H = "  /* Blocks for money stand in a row with what they pay for, and none of them can be left out alone:"
r('search.js', H, """  /* A plan made for somebody else, or from a time when other steps stood before it, still does what was best then (nine hours of Raw Blowfish for a Message in a Bottle, at Fishing 73, where Raw Fanfish brings it faster). So every long step once more: all other
     actions for the same end that take about as long in the state of that moment, or less, the ones with the most to gain first. vain: the pairs of step and action that did not help */
  assay(p, secs, vain = new WeakMap()) {
    const end = Date.now() + 1000 * secs, T = this.T, leash = this.leash, least = Math.max(300, 0.0003 * p.T), dur = k => p.snap[k + 1][0] - p.snap[k][0]; this.leash = 0; let seen = false; try { for (let again = true; again && Date.now() < end;) {
      again = false; const L = []; for (let k = 0; k < p.genes.length && Date.now() < end; k++) {
        const x = p.genes[k], u = x.u, D = x.k === 'do' ? dur(k) : 0; if (!(D > least) || x.a === 'AGI' || vain.get(x) === true) continue; const a = this.act(x.a), money = this.earns(u), m = this.meant(u), w = money ? ['gp', 0] : u[0] === 'have' || u[0] === 'xp' ? u : m[0] === 'have' || m[0] === 'xp' ? m : null; if (!w || u[0] === 'goal') continue
        this.look(p, k); seen = true; const [, s0] = p.snap[k], [, s1] = p.snap[k + 1], got = w[0] === 'gp' ? this.funds(s1) - this.funds(s0) : w[0] === 'xp' ? s1.xp[w[1]] - s0.xp[w[1]] : s1.items[w[1]] - s0.items[w[1]]; vain.set(x, vain.get(x) || new Set()); if (!(got > 0)) continue
        const best = new Map(); for (const z of this.during(s0, () => this.src(s0, w[0] === 'have' ? 'item' : w[0], w[1]))) { const b = z[0]; if (!b.key || b.key === x.a || b.key === 'AGI' || !T.tiers[b.key] || b.kind === 'combat' && w[0] === 'gp' || !z[2].every(q => this.has(s0, q))) continue; const t = z[1] * got; if (t < 1.3 * D && !(best.get(b.key) <= t)) best.set(b.key, t) }
        const n = L.length, V = vain.get(x); for (const [key, t] of best) if (!V.has(key)) L.push([D - t, x, key]); if (L.length === n) vain.set(x, true)      // (nothing left to try for this one)
      }
      L.sort((a, b) => b[0] - a[0]); for (const [, x, key] of L) {
        if (Date.now() > end) break; const k = p.genes.indexOf(x); if (k < 0) continue; { const V = vain.get(x); if (V && V !== true) V.add(key) } const a = this.act(x.a), b = this.act(key), { e, sd, b: low, ...y } = x; let won = null; const c = b.kind === 'combat' ? a.kind === 'combat' ? x.c || 0 : 0 : a.combos && b.combos ? Math.max(0, b.combos.findIndex(z => z.name === a.combos[x.c || 0].name)) : 0; this.look(p, k)
        for (const n of c ? [c, 0] : [0]) { const q = this.clone(won || p); q.genes = p.genes.slice(); q.genes[k] = { ...y, a: key, c: n }; if (this.repair(q, (won || p).T - 30, k, 15) && this.score(q) < this.score(won || p) - 1) won = q } if (won) { p = won; again = true }
      }
    } } finally { this.leash = leash; if (seen) this.look(p) } return p
  }
""" + H)
r('search.js', "sprees: [8, (p, s) => this.sprees(p, s, S.purse ||= new Map())], vend:", "sprees: [8, (p, s) => this.sprees(p, s, S.purse ||= new Map())], assay: [8, (p, s) => this.assay(p, s, S.assayed ||= new WeakMap())], vend:")
r('search.js', "...this.T.step ? ['clearing'] : [], ...this.merged ?", "...this.T.step ? ['clearing'] : [], 'assay', ...this.merged ?")
print('js55v ok')

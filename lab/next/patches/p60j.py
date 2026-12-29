#!/usr/bin/env python3
"""p60j.py <js dir>: tablets in the long steps (harness): (1) a step that earns GP itself (Bob the Farmer) goes in parts, each pays for the tablets of the next (paying): 28.7 h of Thieving with Leprechaun made a plan for kko's 28 goals 8.6 h shorter, all tablets at once made it longer;
(2) what never helped (tablets in fights: 29 attempts, 7 of 25 seconds) comes later (odds_); (3) betimes with a plan of one block"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
rep("""  /* What a step is there for. A step that goes on in a skill whose goal is reached""","""  /* Block k with variant c, whose tablets cost more GP than there are, while the block itself earns GP (Bob the Farmer, a million an hour): all tablets at once ask for hours of other work for GP first. So it goes in parts, and each part pays for the tablets of the next:
     the first one as before when there is too little for half an hour, then with the tablets for as long as the GP last, and so on. The blocks for the place of block k, null: nothing like that */
  paying(p, k, c) {
    const T = this.T, x = p.genes[k], [t0, st] = p.snap[k], D = p.snap[k + 1][0] - t0, u = x.u, a = this.act(x.a); if (!(D > 3600) || !['xp', 'have', 'sec'].includes(u[0]) || a.kind === 'combat' || !a.combos || !a.combos[c]) return null; let k1 = k; while (k1 > 0 && p.genes[k1 - 1].k === 'glove') k1--      // (gloves for the whole step were bought just before it: each part buys its own)
    const r0 = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, u)), r1 = this.rec(st, a, c, this.gearFor(st, a, c, u)); if (!r0 || !r1 || !(r1.gp > 0)) return null; const v = this.worth(a, r1, u) / this.worth(a, r0, u), a0 = u[0] === 'sec' ? 0 : this.held(st, u); if (!(v > 0.5) || !(u[2] > a0)) return null
    let cost = 0; for (const n of r1.neg) {
      const t = r1.it[n], use = -r1.iq[n], G = this.glove.get(t); if (G && use > 0) { cost += use / G[2] * this.glovePrice(st, t); continue } if (this.tabOf.indexOf(t) < 0 || !(use > 0)) continue; let b = Infinity
      for (const z of T.acts) { if (z.skill !== this.SUM || z.kind !== 'artisan' || !z.out.length || z.out[0][0] !== t || !z.inp) continue; const rb = this.at(this.ctx(st, z, 0, []), st), q = rb ? this.item(rb, t) : 0; if (q > 0) b = Math.min(b, Math.max(0, -rb.gp) / q) } if (b < Infinity) cost += use * b }      // cost: GP a second for tablets and gloves
    const D1 = D / v; let gp = Math.max(0, st.gp, p.snap[k1][1].gp); if (!(cost > 0) || !(r1.gp > 0.5 * cost) || gp > 0.9 * cost * D1) return null
    const l = [], bit = Math.min(1800, D1 / 6); let left = 1; if (gp < cost * bit) { const t = Math.min(0.5 * D, (1.1 * cost * bit - gp) / Math.max(1e-9, r0.gp)); l.push([x.c || 0, t / D, x.e]); left -= t / D; gp += r0.gp * t }      // [variant, share of the block]
    while (left > 0) { let f = Math.min(left, 0.6 * gp / cost / D1); if (l.length > 6 || left - f < 0.25 * f) f = left; l.push([c, f]); left -= f; gp += (r1.gp - cost) * f * D1 } if (l.length < 2) return null; let done = 0
    return l.map(([c, f, e]) => { done += f; const end = done > 1 - 1e-9; return { ...x, c, e, u: u[0] === 'sec' ? ['sec', u[1], u[2] * f / (c === (x.c || 0) ? 1 : v), ...u.slice(3)] : end ? u : [...u.slice(0, 2), a0 + done * (u[2] - a0), ...u.slice(3)] } })
  }
  /* What a step is there for. A step that goes on in a skill whose goal is reached""")
rep("""const put = (p, k, x, c) => { const M = no.get(x); M.add(c); let won = null; for (const l of [this.ownwares(p, k, c), [{ ...x, c, e: undefined }]]) { if (!l) continue; const q""","""const put = (p, k, x, c) => { const M = no.get(x); M.add(c); let won = null, paid = false; for (const m of [0, 1, 2]) { const l = m === 0 ? this.ownwares(p, k, c) : m === 1 ? this.paying(p, k, c) : paid ? null : [{ ...x, c, e: undefined }]; if (!l) continue; const q""")
rep("""if (ok && this.score(q) < this.score(won || p) - 1e-6) won = q } return won }""","""if (ok && this.score(q) < this.score(won || p) - 1e-6) { won = q; if (m === 1) paid = true } } return won }""")
# what never helped comes later
rep("""      const offers = (p, x, k) => {""","""      const odds = this.odds_ ||= new Map(), kinds = (x, c) => { const a = this.act(x.a), w = a.kind === 'combat' ? 'fight' : String(a.skill); return a.kind === 'combat' ? [w] : [w, w + (a.combos[c].tabs || []).map(z => '+' + z[0]).join('')] }, rate = w => { let r = 1; for (const q of w) { const z = odds.get(q); if (z) r = Math.min(r, (z[1] + 0.5) / (z[0] + 0.5)) } return r }      // how often tablets in such a step helped so far: [attempts, successes]
      const offers = (p, x, k) => {""")
rep("""L.push(...l.slice(0, 2)); if (l.length > 2) more = true } L.sort((a, b) => b[0] - a[0])
        for (const [, x, c] of L) { if (Date.now() > end || !some(p)) break; const k = p.genes.indexOf(x); if (k < 0) continue; this.glance(p, k); p = put(p, k, x, c) || p }""","""L.push(...l.slice(0, 2).map(z => [...z, kinds(x, z[2])])); if (l.length > 2) more = true }
        while (L.length && Date.now() < end && some(p)) { let b = 0, w = -1; L.forEach((z, n) => { const y = z[0] * rate(z[3]); if (y > w) { w = y; b = n } }); const [, x, c, W] = L.splice(b, 1)[0], k = p.genes.indexOf(x); if (k < 0) continue; this.glance(p, k); const q = put(p, k, x, c); for (const y of W) { const z = odds.get(y) || [0, 0]; z[0]++; if (q) z[1]++; odds.set(y, z) } p = q || p }""")
rep("""slims = this.slims; if (!(p.snap.length > p.genes.length)) return p""","""slims = this.slims; if (!(p.snap.length > p.genes.length) || p.genes.length < 2) return p""")
open(f,'w').write(s); print('p60j ok')

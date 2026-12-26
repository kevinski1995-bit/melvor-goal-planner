# p43a.py <js dir>: `campaign` (search.js): the foes of all long fights are chosen together, a long fight may be shared by several foes: what one drops (a better weapon, food) helps the ones after it. Runs in fray and grind
import sys
D = sys.argv[1]; f = D + '/search.js'; s = open(f, encoding='utf8').read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
M = r'''  /* The foes of all long fights together, in the order they are fought: a foe may drop the weapon or the food that makes the fights after it quicker, and no change of one fight alone shows that. A fight of many hours may be shared by two or three foes. Each part is worked out with the gear that the ones before it have brought; food beyond what the plan eats there costs what it costs at that time, unless a foe before has brought more than was eaten. The best few lists of foes are tried */
  campaign(p, secs = 5, stat = null) {
    const T = this.T, end = Date.now() + 1000 * secs, { slims, due } = this, old = this.fought ||= new Set(), near = this.near_ ||= new Map(), C = T.coins, gear = this.worns_ ||= new Map(T.eq.map((e, n) => [e.i, n])), bone = this.bones_ ||= new Map(T.bonepts); this.slims = false; this.vied = true
    try { for (let more = true, rnd = 0; more && rnd < 6 && Date.now() < end; rnd++) {
      more = false; p = this.bouts(p, 0.002); const g = p.genes, S = p.snap, N = g.length, F = [], stop = Date.now() + 0.6 * (end - Date.now()), coin = new Float64Array(N + 1), late = () => Date.now() > stop && !(this.vied = false); let c0 = Infinity; for (let k = N; k >= 0; k--) coin[k] = c0 = Math.min(c0, S[k][1].items[C] || 0)
      for (let k = 0; k < N; k++) { const x = g[k], t = S[k + 1][0] - S[k][0]; if (x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'xp' && this.styleof(x) >= 0 && t > Math.max(1200, 0.01 * p.T)) F.push({ k, x, t }) } if (!F.length) return p
      if (F.length > 12) { F.sort((a, b) => b.t - a.t); F.length = 12; F.sort((a, b) => a.k - b.k) }
      for (const o of F) {
        const { k, x, t } = o, st = S[k][1], sk = x.u[1], eq = [...this.worn(st)]; o.st = st; o.sk = sk; o.eq = eq; o.has = new Set(eq); o.lv = [...this.levels(st)]; o.end = [...this.levels(S[k + 1][1])]; o.memo = new Map(); o.from = st.xp[sk]; o.xp = S[k + 1][1].xp[sk] - o.from; o.own = [x.a, x.c || 0]
        const was = this.priced(); this.quote(st, 20, 0.35); o.cf = this.cf; o.cc = C ? Math.min(0.4, Math.max(0.05, 0.7 * this.unit(C))) : 0; this.priced(was); if (late()) return p
      }
      // one foe in fight o with the pieces G (sorted) on top of the gear of that time: XP, food eaten less food dropped, coins, prayer points per second and the pieces it drops
      const look = (o, y, c, G) => {
        const id = y + '|' + c + '|' + G.join(), h = o.memo.get(id); if (h !== undefined) return h; const b = this.act(y), l = G.filter(n => !o.has.has(n) && T.eq[n].reqs.every(([s, q]) => q <= (o.end[this.cs.indexOf(s)] ?? 1))), eq = l.length ? [...o.eq, ...l] : o.eq, r = this.bouted(o.st, b, o.lv, eq, eq.join(), null, c, 1), q = r ? this.xpr(b, r, o.sk) : 0; let z = null
        if (q > 0) { let d = 0, bn = -(r.pp || 0); const drop = [], meals = []; for (let n = 0; n < r.n; n++) { const i = r.it[n], v = r.iq[n], e = gear.get(i); if (!(v > 0)) continue; if (bone.has(i)) bn += v * bone.get(i); if (this.foodHeal[i] > 0) { d += v * this.foodHeal[i]; meals.push([i, v * this.foodHeal[i]]) } if (e !== undefined && !o.has.has(e) && !(o.st.items[i] >= 1) && !G.includes(e)) drop.push([1 / v, e]) } drop.sort((a, b) => a[0] - b[0]); z = { q, f: (r.need || 0) - d, need: r.need || 0, meals, c: this.item(r, C), b: bn, p: r.pp || 0, drop } }
        o.memo.set(id, z); return z
      }
      // a piece counts when one of the fights is clearly better with it
      const good = new Map(), helps = e => { let h = good.get(e); if (h === undefined) { h = F.some(o => { const a = look(o, ...o.own, []), b = a && !o.has.has(e) && look(o, ...o.own, [e]); return b && (1 + Math.max(0, b.f) * o.cf) / b.q < 0.995 * (1 + Math.max(0, a.f) * o.cf) / a.q }); good.set(e, h) } return h }
      // so much XP against one foe: how long it takes, what it eats, and the pieces that are there afterwards
      const fight = (o, y, c, G, x) => {
        let z = look(o, y, c, G), u = 0, f = 0, cn = 0, pp = 0, bn = 0, H = G; if (!z) return null
        for (let n = 0; ; n++) { const d = n < 4 ? z.drop.find(d => !H.includes(d[1]) && u < d[0] && d[0] < u + x / z.q && helps(d[1])) : undefined, dt = d ? d[0] - u : x / z.q; u += dt; x -= dt * z.q; f += dt * z.f; cn += dt * z.c; pp += dt * z.p; bn += dt * z.b; if (!d) break; H = [...H, d[1]].sort((a, b) => a - b); const w = look(o, y, c, H); if (w) z = w }
        return { u: u * o.fit, f: f * o.fit, c: cn * o.fit, p: pp * o.fit, b: bn * o.fit, G: H, z }
      }
      const W = []; for (const o of F) {
        o.fit = 1; const z = fight(o, ...o.own, [], o.xp); o.fit = z ? o.t / z.u : 0; if (!(o.fit > 0.5 && o.fit < 2)) continue      // (fit: what the estimate leaves out, levels that rise)
        const style = o.x.a.slice(o.x.a.lastIndexOf(':') + 1), lv = o.lv, nk = `${style}|${o.sk}|${this.cs.map((q, n) => q === this.SLAY ? Math.floor(lv[n] / 10) : q === this.HP || q === this.PRAY || q === 18 ? 0 : Math.round(lv[n] / 6)).join()}`; let top = near.get(nk)
        if (!top) { top = []; const ek = o.eq.join(); for (const y of this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = this.bouted(o.st, b, lv, o.eq, ek, HERE, 0, 2), m = r ? this.xpr(b, r, o.sk) : 0; if (m > 0) top.push([m, y]) } top.sort((a, b) => b[0] - a[0]); if (near.size > 400) near.clear(); near.set(nk, top) }
        const m0 = (top.find(z => z[1] === o.x.a) || [0])[0]; o.l = [o.own]; let seen = 0; for (const [m, y] of top) { if (m < 0.7 * m0 || seen >= 20) break; if (!(this.act(y).reqs || []).every(q => this.has(o.st, q))) continue; if (y !== o.x.a) seen++; for (const c of o.x.c ? [o.x.c, 0] : [0]) if (y !== o.x.a || c !== o.own[1]) o.l.push([y, c]) }
        const n = o.t > 0.1 * p.T ? 4 : o.t > 0.05 * p.T ? 3 : o.t > 0.02 * p.T ? 2 : 1; for (let i = 0; i < n; i++) W.push({ o, i, n, x: o.xp / n, old: null }); if (late()) return p
      }
      if (!W.length) return p; let f0 = Infinity; for (let k = N; k >= W[0].o.k; k--) { const it = S[k][1].items; let f = 0; for (const [i] of T.food) f += it[i] * this.foodHeal[i]; f0 = Math.min(f0, f) }      // (food that nobody ever needs)
      // forward over the fights: the best lists so far by time, with the food that was gained or lost against the plan
      let eat = 0; for (let i = W.length - 1; i >= 0; i--) { const w = W[i], { o } = w; w.later = eat; w.old = fight(o, ...o.own, [], w.x); let m = 0; for (const y of o.l) { const z = fight(o, ...y, [], w.x); if (z && z.u < w.old.u) m = Math.max(m, z.f - w.old.f) } eat += m }      // later: so much more food the fights after it could use at most
      let B = [{ t: 0, s: f0, m: coin[W[0].o.k], b: 0, G: [], l: [], n: 0 }], base = 0; for (const w of W) {
        const { o } = w, Q = [], z0 = w.old; base += z0.u; for (const b of B) for (let n = 0; n < o.l.length; n++) { let z = fight(o, ...o.l[n], b.G, w.x); if (!z) continue; if (z.p > 1.03 * z0.p + 100 && o.l[n][1]) { const y = fight(o, o.l[n][0], 0, b.G, w.x), h = (z0.p + 100) / z.p; if (!y) continue; z = { ...z, u: h * z.u + (1 - h) * y.u, f: h * z.f + (1 - h) * y.f, c: h * z.c + (1 - h) * y.c, b: h * z.b + (1 - h) * y.b, p: z0.p } } let s = b.s + z0.f - z.f, m = b.m + z.c - z0.c, h = b.b + z.b - z0.b, c = 0; if (s < 0) { c -= s * o.cf; s = 0 } if (m < 0) { c -= m * o.cc; m = 0 } if (h < 0) { c -= 0.12 * h; h = 0 } Q.push({ t: b.t + z.u + c, s, m, b: h, G: z.G, l: [...b.l, n], n: b.n + (n > 0) }) }
        for (const z of Q) z.v = z.t + 20 * z.n - 0.3 * o.cf * Math.min(z.s, w.later); Q.sort((a, b) => a.v - b.v); const kept = new Map(); B = []; for (const z of Q) { const id = z.G.join() + '|' + Math.round(Math.min(z.s, w.later) / 1e4), m = kept.get(id) || 0; if (m >= 3) continue; kept.set(id, m + 1); B.push(z); if (B.length >= 200) break } if (late()) return p
      }
      B = B.filter(z => z.n && z.t < base - 60).sort((a, b) => a.t + 20 * a.n - b.t - 20 * b.n)
      if (stat && stat.show && B[0]) { let G = [], s = f0; stat.show(W.map((w, i) => { const { o } = w, z = fight(o, ...o.l[B[0].l[i]], G, w.x), f = v => (v / 3600).toFixed(2); G = z.G; s = Math.max(0, s + w.old.f - z.f); return [o.k, w.i, f(w.old.u), o.own.join(), B[0].l[i] ? '-> ' + f(z.u) + ' ' + o.l[B[0].l[i]].join() : '', 'food', w.old.f | 0, z.f | 0, s | 0, 'coins', w.old.c | 0, z.c | 0, 'at', o.cc.toFixed(2), 'bones', w.old.b | 0, z.b | 0, G.map(n => T.items[T.eq[n].i]).join()].join(' ') })) } if (stat && stat.say) stat.say(B.slice(0, 6).map(z => ({ gain: (base - z.t) / 3600, n: z.n, G: z.G.map(n => T.items[T.eq[n].i]) })), p)
      let tries = 0; for (const z of B) {
        if (tries >= 5) break; if (Date.now() > end) { this.vied = false; break } const id = Math.round(100 * Math.log(p.T)) + z.l.map((n, i) => n ? W[i].o.sk + W[i].o.l[n].join() + W[i].i + Math.round(W[i].o.from / 1e4) : '').join(); if (old.has(id)) continue; old.add(id); tries++
        const q = this.clone(p), left = new Map(), put = new Map(); let G = []; for (let i = 0; i < W.length; i++) { const { o, n } = W[i]; if (!put.has(o)) put.set(o, []); const l = put.get(o), y = z.l[i], e = l[l.length - 1], w = fight(o, ...o.l[y], G, W[i].x); G = w.G; if (e && e.y === y) { e.to++; e.u += w.u; e.z = w.z } else l.push({ y, to: (e ? e.to : 0) + 1, n, u: w.u, z: w.z }) }
        const pool = new Map()      // the food that the new foes drop, and what the ones before them would have eaten
        q.genes = []; let first = N; for (let k = 0; k < N; k++) {
          const o = F.find(o => o.k === k), l = o && put.get(o); if (!l || l.length === 1 && !l[0].y) { q.genes.push(g[k]); continue } first = Math.min(first, k); let a = o.from; const same = l.reduce((t, e, m) => t + (e.y ? 0 : e.to - (m ? l[m - 1].to : 0)), 0) / l[0].n, i0 = S[k][1].items, i1 = S[k + 1][1].items; for (const [i] of T.food) { const v = (i0[i] - i1[i]) * this.foodHeal[i] * (1 - same); if (v > 0) pool.set(i, (pool.get(i) || 0) + v) }
          const top = o.from + o.xp, full = top < o.x.u[2] - 1 ? ['xp', o.sk, top >= this.gXp[o.sk] - 1 && this.gXp[o.sk] > o.from ? this.gXp[o.sk] : top] : o.x.u      // (the last fight of a plan stops where the goal is reached)
          l.forEach((e, m) => { const u = m < l.length - 1 ? ['xp', o.sk, o.from + o.xp * e.to / e.n] : e.y ? full : o.x.u, [y, c] = o.l[e.y]; if (!e.y) q.genes.push({ ...o.x, u }); else {
              const own = e.z.meals.reduce((t, z) => t + z[1], 0), x = { ...o.x, a: y, c, u, f: undefined, fed: undefined }, most = e.z.meals.reduce((b, z) => z[1] > (b ? b[1] : 0) ? z : b, null)
              if (own >= e.z.need) { for (const [i, v] of e.z.meals) pool.set(i, (pool.get(i) || 0) + (v - e.z.need * v / own) * e.u); q.genes.push(most ? { ...x, f: most[0] } : x) }
              else {
                let D = (e.z.need - own) * e.u, from = a; for (const [i, h] of [...pool].sort((a, b) => b[1] - a[1])) { if (D <= 0 || h < 0.1 * D) break; const share = Math.min(1, h / D), to = share > 0.97 ? u[2] : from + (u[2] - from) * share; q.genes.push({ ...x, u: ['xp', o.sk, to], f: i }); pool.set(i, h - D * share); D -= D * share; from = to; if (share > 0.97) { D = 0; break } }
                if (D > 0) { const st = this.copy(o.st); st.xp[o.sk] = Math.max(st.xp[o.sk], from); st.cm = undefined; q.genes.push(...this.dine(p, S[k][0], st, x, left)) }
              }
            } a = u[2] })
        }
        const v = base - z.t, l0 = stat && stat.log && q.genes.slice(); this.due = Math.min(due || Infinity, end + 1000, Date.now() + 3000); if (stat) stat.tried = (stat.tried || 0) + 1; const ok = this.repair(q, p.T + Math.max(0.5 * v, 600), first, 120), r = ok ? this.excess(q, 0.5) : q; this.due = due; if (stat && stat.log) stat.log({ v, n: z.n, ok, T: ok ? r.T : null, why: ok ? null : q.why, l0, first }, p)
        if (ok && this.score(r) < this.score(p) - 1e-6) { if (stat) stat.ok = (stat.ok || 0) + 1; p = r; more = true; break }
      }
    } } finally { this.slims = slims; this.due = due } return p
  }
'''
r('  /* a fight as the passes for the fights see it (blur, see rank in core.js): the record or null */\n', M + '  /* a fight as the passes for the fights see it (blur, see rank in core.js): the record or null */\n')
open(f, 'w', encoding='utf8').write(s); print('ok')

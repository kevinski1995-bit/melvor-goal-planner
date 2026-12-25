#!/usr/bin/env python3
# p36u: capes(): the training of a skill goes in front of long steps that its cape (or a tool with a level) would make much faster; job in strive and grind
import sys, os
D = sys.argv[1]; f = os.path.join(D, 'search.js'); t = open(f).read()
def rep(a, b, n=1):
    global t
    assert t.count(a) == n, (t.count(a), a[:120]); t = t.replace(a, b)
body = r'''  /* A cape, or a tool with a level, helps only once its level is reached, and no other kind of work looks at it before that. When steps that are there for something else would be much faster with it (the coal for Smithing with the Mining
     Skillcape: twice as much), the training of that skill goes in front of them. Pieces that are not reached at all count too, when what they save is clearly more than the training */
  capes(p, secs = 4, stat = this.capes_ = { from: p.T, tried: 0, ok: 0 }) {
    const T = this.T, end = Date.now() + 1000 * secs, vain = this.capeoff ||= new Map(); for (let turn = 0; turn < 4 && Date.now() < end; turn++) {
      const by = new Map(), L = []; p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI') return; const d = p.snap[k + 1][0] - p.snap[k][0]; if (d > Math.max(300, 2e-3 * p.T)) L.push([d, k]) }); L.sort((x, y) => y[0] - x[0]); L.length = Math.min(L.length, 50)
      for (const [d, k] of L) {
        const x = p.genes[k], st = this.copy(p.snap[k][1]), a = this.tier(st, x.a), c = x.c || 0; if (!a || a.kind === 'combat' || a.kind === 'course') continue; const b = { u: x.u, a, c }, gear = this.gearFor(st, a, c, x.u), v0 = this.gain(b, st, gear), [w, q] = this.aim(x.u); if (!(v0 > 0)) continue
        const add = (n, z, reqs, worn) => {
          let s = -1, y = 0; for (const r of reqs) { if (r[0] === 4 || this.has(st, r)) continue; if (r[0] !== 0 || s >= 0 && s !== r[1]) return; s = r[1]; y = Math.max(y, r[2]) } if (s < 0 || w === 'xp' && q === s) return
          const back = this.lend(st, z), v = this.gain(b, st, worn); back(); if (!(v > 1.02 * v0)) return; const id = n + '|' + s; let e = by.get(id); if (!e) by.set(id, e = { n, z, s, y, at: [], all: 0 }); e.y = Math.max(e.y, y); e.at.push([k, d * (1 - v0 / v)]); e.all += d * (1 - v0 / v)
        }
        for (const g of a.gear || []) if (st.items[g[0]] < 1 - 1e-9 && this.shop.has(g[0]) && !(a.combos && a.combos[c] && a.combos[c].gl && g[1] === 'Gloves')) add('i' + g[0], { i: g[0] }, g[3].filter(y => y[0] !== 2), [...gear.filter(y => y[1] !== g[1]), g])
        for (const o of this.boostList(a)) { const y = T.boosts[o]; if (!st.own[o] && !(st.bt[o] & 128) && y.ok && !this.noBuy[o] && y.kind !== 'agility' && !y.key.startsWith('astro:')) add('o' + o, { o }, [...y.anc, o].flatMap(b => T.boosts[b].reqs), gear) }
      }
      let any = false; for (const e of [...by.values()].filter(e => e.all > Math.max(900, 5e-3 * p.T)).sort((x, y) => y.all - x.all).slice(0, 6)) {
        if (Date.now() > end) break; e.at.sort((x, y) => x[0] - y[0]); const N = p.genes.length, last = p.snap[N][1], never = last.xp[e.s] < e.y - 0.5 ? this.train_t(last, e.s, e.y) : 0, B = e.at.map(([k, t]) => [p.genes[k], t, p.snap[k][0]]); let rest = e.all, best = null, tried = 0
        for (const [x, t, at] of B) {
          if (tried > 2 || Date.now() > end) break; const k = p.genes.indexOf(x), all = rest; rest -= t; if (k < 0 || t < 0.08 * e.all) continue; const w = e.z.o !== undefined ? this.bill(p.snap[k][1], e.z.o) : { gp: this.shop.get(e.z.i)[1], cost: this.shop.get(e.z.i)[4] || [] }, cost = w.gp * Math.min(this.cg, this.costs(p, k).gp) + w.cost.reduce((s, [i, q]) => s + this.unit(i) * q, 0) + never, hope = all - cost; if (!(hope > Math.max(600, 0.25 * all))) break
          const id = e.n + '|' + Math.round(50 * at / p.T); if (Math.abs((vain.get(id) || 0) / p.T - 1) < 0.02) continue; tried++; stat.tried++
          for (const how of [0, 1]) {      // 1: with the steps that earn money with that skill, what they teach is wasted once the level is there
            const l = [], g = []; let coin = 0, by = null; for (let j = 0; j < N; j++) {
              const y = p.genes[j], A = p.snap[j][1], open = j >= k && y.k === 'do' && A.xp[e.s] < e.y - 0.5; if (how && j >= k && y.k === 'do' && y.u[0] === 'gp' && y.a !== 'AGI' && this.act(y.a).skill === e.s) { by ||= y; coin += Math.max(0, this.funds(p.snap[j + 1][1]) - this.funds(A)) } else if (open && y.u[0] === 'xp' && y.u[1] === e.s) { l.push(y.u[2] > e.y + 0.5 ? { ...y, u: ['xp', e.s, e.y] } : y); if (y.u[2] > e.y + 0.5) g.push(y) } else g.push(y)
            }
            if (how && !by) break; if (by) l.unshift({ ...by, u: ['gp', 0, this.funds(p.snap[k][1]) + coin] }); g.splice(k, 0, ...l, e.z.o !== undefined ? { k: 'buy', g: e.z.o } : { k: 'item', i: e.z.i }); const q = this.clone(p), slims = this.slims; q.genes = g; q.snap.length = Math.min(q.snap.length, k + 1); let ok; this.slims = false; try { ok = this.repair(q, p.T + 0.5 * hope, k, 120) } finally { this.slims = slims }
            let r = q; if (ok && this.score(q) > this.score(p) - 0.5 * hope) r = this.excess(q, Math.min(4, Math.max(0.5, (end - Date.now()) / 1000))); stat.log && stat.log(e, k, hope, ok ? q.T : 0, ok ? r.T : 0, how, q); if (ok && this.score(r) < this.score(p) - 1 && (!best || this.score(r) < this.score(best))) best = r
          } if (!best) vain.set(id, p.T)
        }
        if (best) { p = best; any = true; stat.ok++; break }
      } if (!any) break
    } stat.to = p.T; return p
  }
'''
a = "  /* Tools and bonuses for the longest steps, right after a plan was put together"
rep(a, body + a)
if 'nojob' not in sys.argv:
    rep("left: [1.5, ", "capes: [3, (p, s) => this.capes(p, s)], left: [1.5, ")
    rep("'left', 'tools', 'forgo', 'cut',", "'left', 'tools', 'capes', 'forgo', 'cut',")
    rep("unspent: [12, (p, s) => this.unspent(p, s)],", "unspent: [12, (p, s) => this.unspent(p, s)], capes: [10, (p, s) => this.capes(p, s)],")
open(f, 'w').write(t); print('ok')

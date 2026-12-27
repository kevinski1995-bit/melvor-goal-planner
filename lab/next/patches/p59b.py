#!/usr/bin/env python3
"""p59b.py <js folder>: move `schooling`: a foe that drops what a long step is for, with training for it first. All Magic Tree Seeds left over from 24 kinds of seeds: Bob the Farmer 19.0 h, the Master Farmer with all the training for him 14.2 h; the search never looked at him, because at the levels of that moment he brings next to nothing"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
r("  /* The foes of all long fights together, in the order they are fought:","""  /* A foe that brings next to nothing at the levels of now may be the quickest source once the character has trained for some hours: the last 24 Magic Tree Seeds with Thieving 87 and Strength 35 took 19 h with Bob the Farmer, and 14 h with the Master Farmer, all the training for him included. Prices only know the levels of the moment.
     So each long step for an item against every foe that drops it, with some levels first of what makes the fight quicker: trained by that foe itself or where the experience comes fastest. What comes close to the plan as it is goes on as a side line. vain: what was tried */
  schooling(p, secs = 3, vain = this.schooled_ ||= new Map(), stat = null) {
    const end = Date.now() + 1000 * secs, T = this.T, { leash, due } = this, H = 3600, S = p.snap, J = [], C = [], G = this.goal, sk = s => T.skills.indexOf('melvorD:' + s), HP = sk('Hitpoints'), melee = this.stances(), teams = [['Attack', 'Strength', 'Defence'], ['Ranged', 'Defence'], ['Magic', 'Defence']].map(l => l.map(sk)), team = a => a.skill in melee ? 0 : a.skill === teams[1][0] ? 1 : a.skill === teams[2][0] ? 2 : 0
    const lack = st => G.items.filter(([i, n]) => st.items[i] < n - 1e-6), rise = (z, s, l) => { const y = this.X(l) + 1 - z.xp[s]; if (!(y > 0)) return z; const q = this.copy(z); q.xp[s] += y; q.xp[HP] += y / 3; q.ok = 0; q.cm = undefined; return q }
    p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || x.h) return; const D = S[k + 1][0] - S[k][0]; if (!(D > Math.max(1800, 0.02 * p.T))) return; const l = x.u[0] === 'goal' ? lack(S[k][1]) : [], m = x.u[0] === 'goal' ? l.length === 1 && !G.gp ? ['have', l[0][0]] : [] : this.meant(x.u); if (m[0] !== 'have') return; const i = m[1], n = S[k + 1][1].items[i] - S[k][1].items[i], id = `${x.a}|${i}|${Math.round(3 * Math.log(D))}|${Math.round(S[k][0] / H / 4)}`; if (n > 1e-6 && !(p.T > 0.97 * vain.get(id))) J.push([D, k, i, n, id]) })
    J.sort((a, b) => b[0] - a[0]); this.leash = 0; try {
      for (const [D, k, i, n, id] of J.slice(0, 6)) {
        if (Date.now() > end) break; vain.set(id, p.T); const x = p.genes[k], st = S[k][1], was = this.priced(); this.quote(st, 20, 0.35)
        try {
          const foes = new Map(), most = 0.03 * D, own = [...this.worn(st)], kit = T.eq.map((e, n) => n).filter(n => own.includes(n) || this.unit(T.eq[n].i) < 5 * most && this.now(st, T.eq[n].i, 1) < most), rate = (z, a) => { const eq = kit, r = this.bouted(z, a, [...this.levels(z)], eq, eq.join(), HERE, 0), q = r ? this.item(r, i) : 0; return q > 0 ? [q, r] : null }
          if (!this.byItem) this.sources(this.live(st), 'item', -1); for (const a of this.byItem.get(i) || []) if (a.kind === 'combat' && T.tiers[a.key] && !a.event && !(a.key === x.a) && (a.reqs || []).every(q => q[0] === 0 || this.has(st, q))) { const b = a.key.slice(0, a.key.lastIndexOf(':')) + '|' + team(a); if (!foes.has(b)) foes.set(b, []); foes.get(b).push(this.tier(st, a.key)) }
          for (const [b, l] of foes) {
            if (Date.now() > end) break; const sks = teams[+b.slice(b.lastIndexOf('|') + 1)], base = b.slice(0, b.lastIndexOf('|')), best = (z, n) => { let o = null; for (const a of l) { const y = rate(z, a); if (!y) continue; const t = n / y[0] * (1 + (y[1].need || 0) * this.cf); if (!o || t < o[0]) o = [t, a, y[1]] } return o }
            let high = st; for (const s of sks) high = rise(high, s, Math.min(99, this.level(st.xp[s]) + 40)); const top = best(high, n); if (!top || top[0] > 0.9 * D) continue
            // some hours of training: which skill how far, twice or three times one after the other, each where it makes the whole shortest
            let z = st, left = n, spent = 0, ups = [], o = best(z, left), v = o ? o[0] : Infinity; for (let round = 0; round < 3; round++) {
              let c = null; for (const s of sks) { const l0 = this.level(z.xp[s]); for (const d of [6, 13, 24, 36]) { const to = Math.min(99, l0 + d), y = this.X(to) + 1 - z.xp[s]; if (!(y > 0) || Date.now() > end) continue; const mid = rise(z, s, this.level(z.xp[s] + y / 2)), z2 = rise(z, s, to), src = this.src(mid, 'xp', s), w = src.length ? this.choose(mid, src, y) : null, ways = w ? [[w[1] * y + this.ulock(z, w[2] || []), 0, w]] : []
                if (melee[s] && sks === teams[0] && T.tiers[base + ':' + melee[s]]) { const a = this.tier(st, base + ':' + melee[s]), r = rate(mid, a), q = r ? this.xpr(a, r[1], s) : 0; if (q > 0) ways.push([y / q * (1 + (r[1].need || 0) * this.cf), y / q * r[0], a]) }
                for (const [t, got, how] of ways) { const o2 = left - got > 0 ? best(z2, left - got) : [0, null], w = o2 ? spent + t + o2[0] : Infinity; if (w < (c ? c.w : v) - 60) c = { w, s, to, z2, t, got, how, o: o2 } } } }
              if (!c) break; ups.push([c.how, ['xp', c.s, this.X(c.to) + 1]]); spent += c.t; left -= c.got; z = c.z2; v = c.w; if (!c.o[1]) { o = null; break } o = c.o
            }
            if (v < 1.15 * D && (o || ups.length)) C.push([D - v, x, ups, o ? o[1] : null, i, D])
          }
        } finally { this.priced(was) }
      }
      C.sort((a, b) => b[0] - a[0]); if (stat && stat.say) stat.say(C); const L = this.offer(); let tries = 0; for (const [v, x, ups, a, i, D] of C.slice(0, 12)) {
        if (Date.now() > end && tries > 1) break; const k = p.genes.indexOf(x); if (k < 0) continue; const { e, sd, b, f, w, ...y } = x, q = this.clone(p), g = ups.map(([how, u]) => this.do(how, u)); if (a) g.push({ ...y, a: a.key, c: 0 }); q.genes = [...p.genes.slice(0, k), ...g, ...p.genes.slice(k + (a ? 1 : 0))]; tries++
        this.due = Math.min(due || Infinity, Date.now() + 3000); let ok; try { ok = this.repair(q, p.T + 0.4 * D, k, 80) } finally { this.due = due } if (stat && stat.log) stat.log(v, x, g, ok ? q.T : null, q.why); if (!ok) continue; let r = q; if (a) { const armed = this.armed; this.armed = undefined; try { r = this.armour(q, Math.min(4, 0.5 * secs + 1)) } finally { this.armed = armed } } const s = this.score(r); if (stat && stat.log && r !== q) stat.log(v, x, [], r.T, null); if (s < this.score(p) - 1) p = r; else L.side.push({ p: r, n: 'schooling', t: 2, s })
      }
    } finally { this.leash = leash; this.due = due } return p
  }
  /* The foes of all long fights together, in the order they are fought:""")
open(p,'w').write(s); print('p59b ok')

# p54d.py <search.js>: what a player finds odd in a plan: gloves bought for a single action (waste), the same thing bought in several goes, gloves bought long before they are worn (orderly)
import sys
p=sys.argv[1]; s=open(p).read(); a="  /* blocks that the goal itself asks for */\n"; assert s.count(a)==1
s=s.replace(a,r'''  /* Gloves (and what else comes from the shop) that a step uses only a little of are bought for next to nothing: Mining Gloves for 75'000 GP and a single ore. The search looks at long blocks, so nobody notices. The step without
     them, and the purchase before it goes; whoever needs it later buys it then */
  waste(p, secs = 1) {
    const end = Date.now() + 1000 * secs, no = this.wasted_ ||= new WeakMap(), stat = this.waste_ ||= { tried: 0, ok: 0, s: 0 }
    for (let k = p.genes.length - 1; k >= 0 && Date.now() < end; k--) {
      const x = p.genes[k]; if (x.k !== 'do' || !x.c || x.a === 'AGI' || no.get(x) > 2) continue; const a0 = this.act(x.a); if (a0.kind === 'combat' || a0.kind === 'course' || !a0.combos) continue
      const S = p.snap, st = S[k][1], a = this.tier(st, x.a) || a0; if (!a.combos[x.c]) continue
      for (const i of this.supplies(a, x.c)) {
        if (!this.glove.has(i) && !this.shop.has(i)) continue; const used = st.items[i] - S[k + 1][1].items[i]; let j = k - 1; while (j >= 0 && !((p.genes[j].k === 'glove' || p.genes[j].k === 'item') && p.genes[j].i === i)) j--; if (j < 0) continue
        const got = S[j + 1][1].items[i] - S[j][1].items[i]; if (!(got > 0) || !(used < 0.25 * got)) continue; no.set(x, (no.get(x) || 0) + 1); const c = this.what(st, a, x.c, new Set([i]), x.u); if (c === x.c) continue; stat.tried++
        const q = this.clone(p); q.genes = p.genes.map((y, n) => n === k ? { ...x, c } : y); q.genes.splice(j, 1); if (this.repair(q, p.T - 1, j, 30) && this.score(q) < this.score(p) - 1) { stat.ok++; stat.s += p.T - q.T; p = q; k = Math.min(k + 1, p.genes.length); break }
      }
    }
    return p
  }
  /* What is bought although no step gets faster by it or asks for it: gloves that nobody wears afterwards, an axe after the last tree, an upgrade that changes nothing. In seconds it costs next to nothing, but a player asks what it is
     for. Every purchase is looked at once (this.useful_) */
  useless(p, secs = 1) {
    const end = Date.now() + 1000 * secs, B = this.T.boosts, M = this.useful_ ||= new WeakSet(), N = p.genes.length, stat = this.useless_ ||= { tried: 0, ok: 0 }, slims = this.slims, own = new Set(this.goal.own || []); for (const z of this.goal.buy || []) own.add(Array.isArray(z) ? z[0] : z)
    const without = (l, fixes) => { const q = this.clone(p), no = new Set(l), k = p.genes.findIndex(x => no.has(x)); if (k < 0) return false; q.genes = p.genes.filter(x => !no.has(x)); stat.tried++; if (!this.repair(q, p.T + 0.5, k, fixes) || !(q.genes.length < p.genes.length || q.T < p.T - 1) || !(this.score(q) < this.score(p) + 0.5)) return false; p = q; stat.ok += l.length; return true }
    this.slims = false; try {
      const worn = new Set(), idle = []; for (let k = N - 1; k >= 0; k--) { const x = p.genes[k]; if (x.k === 'glove') { if (!worn.has(x.i)) idle.push(x) } else if (x.k === 'do') for (const i of p.uses[k] || []) if (this.glove.has(i)) worn.add(i) }
      if (idle.length && !without(idle, 3)) for (const x of idle) if (Date.now() < end && !M.has(x) && !without([x], 3)) M.add(x)
      const need = new Set(own); for (const g of own) if (B[g]) for (const a of B[g].anc) need.add(a); const l = []; for (let k = p.genes.length - 1; k >= 0; k--) { const x = p.genes[k]; if (x.k !== 'buy') continue; if (!need.has(x.g) && !M.has(x)) l.push(x); need.add(x.g); for (const a of B[x.g].anc) need.add(a); for (const r of B[x.g].reqs) if (r[0] === 4) need.add(r[1]) }
      // things that are made or fetched and that no later step uses (a carp cooked for nobody): from the end, so that what they were made of goes with them. All at once first, then one by one, what costs most first
      const used = new Set(this.goal.items.map(z => z[0])), vain = [], cost = new Map(l.map(x => [x, B[x.g].gp * (this.cg_ ?? this.cg)])); for (let k = p.genes.length - 1; k >= 0; k--) { const x = p.genes[k], t = p.snap[k + 1][0] - p.snap[k][0]; if (x.k === 'do' && x.u[0] === 'have' && !used.has(x.u[1]) && !M.has(x) && t < 1800) { vain.push(x); cost.set(x, t); continue } for (const i of p.uses[k] || []) used.add(i) }
      if (vain.length > 1 && Date.now() < end && without(vain, 0)) for (const x of vain) cost.delete(x)
      const Q = this.quickly_ ||= new WeakSet(), L = [...cost].sort((a, b) => b[1] - a[1]).map(z => z[0]), left = []; for (const x of L) { if (Date.now() > end) break; if (Q.has(x)) left.push(x); else if (!without([x], 0)) { Q.add(x); left.push(x) } }
      for (const x of left) { if (Date.now() > end) break; if (!without([x], 8)) M.add(x) }      // (with a few repairs, that takes ten times as long: something else may have relied on the experience)
      // crumbs: a few seconds for the rest of something (one herring, four XP) that the step before or after it can do as well (not the ones that last no time: they make sure of something, secure)
      for (const x of p.genes.filter((x, k) => { const t = p.snap[k + 1][0] - p.snap[k][0]; return x.k === 'do' && t > 0.01 && t < 6 && !M.has(x) })) { if (Date.now() > end) break; if (!without([x], 3)) M.add(x) }
    } finally { this.slims = slims } return p
  }
  /* A step until there is a part of a piece of gear (0.4 of a cape) goes on in the game until the whole piece is there. Such a step goes, or it asks for the whole piece */
  pieces(p, secs = 0.5) {
    const end = Date.now() + 1000 * secs, M = this.parts_ ||= new WeakSet()
    for (let k = 0; k < p.genes.length && Date.now() < end; k++) {
      const x = p.genes[k]; if (x.k !== 'do' || x.u[0] !== 'have' || !(x.u[2] < 0.999) || !(this.place[x.u[1]] >= 0) || this.stack[x.u[1]] || M.has(x)) continue; M.add(x); let best = null
      for (const y of [null, { ...x, u: [x.u[0], x.u[1], 1, ...x.u.slice(3)] }]) { const q = this.clone(p); q.genes = p.genes.flatMap(z => z !== x ? [z] : y ? [y] : []); if (this.repair(q, p.T + 120, k, 6) && this.score(q) < this.score(best || p) + (best ? -1 : 120)) best = q } if (best) { p = best; k = Math.max(-1, k - 1) }
    } return p
  }
  /* what can only be had with item b (the fish of the secret area with the message in a bottle), and the actions that need any of it */
  dependents(b) {
    const M = this.dependents_ ||= new Map(); let r = M.get(b); if (r) return r; const D = new Set([b]), keys = new Set()
    for (let more = true; more;) { more = false; for (const k of this.keys) { if (keys.has(k)) continue; const l = this.T.tiers[k].map(n => this.T.acts[n]); if (l.every(a => (a.reqs || []).some(q => q[0] === 2 && D.has(q[1])) || (a.inp || []).some(q => D.has(q[0])))) { keys.add(k); more = true; for (const a of l) for (const [o] of a.perfect >= 0 ? [...a.out, [a.perfect]] : a.out || []) if (o >= 0 && !D.has(o) && this.makers(o).every(z => keys.has(z.key))) D.add(o) } } }
    M.set(b, r = { D, keys }); return r
  }
  /* Hours for one rare piece the goal does not ask for (8 h of blowfish for the message in a bottle in a plan of 46 h): is the plan shorter without it and without all that can only be had with it? One step at a time cannot find that
     out, because every other step that uses it asks for it again. The longest first */
  dispense(p, secs = 2, share = 0.03) {
    const end = Date.now() + 1000 * secs, asked = new Set(this.goal.items.map(z => z[0])), M = this.dispensed_ ||= new Map(), was = [this.due, this.ban, this.part], seen = new Set(), stat = this.dispense_ ||= { tried: 0, ok: 0, s: 0 }
    const what = x => { if (x.k !== 'do') return -1; const u = x.u, sec = u[0] === 'sec' && u[3] === 'have', i = u[0] === 'have' ? u[1] : sec ? u[4] : -1; return i >= 0 && (sec ? u[5] : u[2]) < 3.01 && !asked.has(i) ? i : -1 }
    while (Date.now() < end) {
      const l = new Map(); p.genes.forEach((x, k) => { const i = what(x); if (i < 0 || seen.has(i)) return; const z = l.get(i) || [0, k]; z[0] += p.snap[k + 1][0] - p.snap[k][0]; l.set(i, z) })
      let b = -1, t = Math.max(900, share * p.T); for (const [i, z] of l) if (z[0] > t && !(p.T > 0.98 * (M.get(i) || Infinity))) { b = i; t = z[0] } if (b < 0) break
      seen.add(b); stat.tried++; const { D, keys } = this.dependents(b), T0 = p.T, k0 = l.get(b)[1], S = p.snap, left = []; let r = this.score(p) - 1, best = null
      p.genes.forEach((y, k) => { if (y.k !== 'do') { if (y.k !== 'item' || !D.has(y.i)) left.push(y); return } if (what(y) === b || keys.has(y.a) || y.u[0] === 'have' && D.has(y.u[1])) return
        const a = this.act(y.a); if (y.f >= 0 && D.has(y.f)) y = { ...y, f: -1 }; if (a.kind !== 'combat' && y.c) { const z = this.tier(S[k][1], y.a) || a; if (z.combos[y.c] && this.supplies(z, y.c).some(i => D.has(i))) y = { ...y, c: this.what(S[k][1], z, y.c, D, y.u) } } left.push(y) })
      this.due = Math.min(was[0] || Infinity, Math.max(end, Date.now() + 1500)); this.ban = new Set([...(was[1] || []), ...keys])
      this.part = (pl, e) => { const y = pl.genes[e.k]; return !!y && y.k !== 'slots' && e.kind !== 'goal' && (e.kind === 'item' && D.has(e.what) || y.k === 'do' && y.a.startsWith('combat:') && ((this.vars[y.c || 0] || {}).wear || []).some(i => D.has(i))) }
      try { const q = this.clone(p); q.genes = left; for (const x of [q, this.plan(left.slice())]) if (this.repair(x, x === q ? p.T : 1.06 * p.T + 3600, x === q ? k0 : 0, x === q ? 100 : 300) && this.score(x) < r) { best = x; r = this.score(x) } } finally { [this.due, this.ban, this.part] = was }
      if (best) { stat.ok++; stat.s += T0 - best.T; p = best } else M.set(b, p.T)
    } return p
  }
  /* An axe, a rod and a pickaxe as soon as there is money for them, also in the middle of a step, and the work goes on with the better tool (the player's rule; for a cheap tool it is a matter of seconds) */
  betimes(p, secs = 0.4) {
    const end = Date.now() + 1000 * secs, B = this.T.boosts, M = this.prompted_ ||= new WeakSet(), stat = this.betimes_ ||= { tried: 0, ok: 0, s: 0 }, slims = this.slims; if (!(p.snap.length > p.genes.length)) return p
    const of = this.tooled_ ||= B.map(b => { const m = b.kind === 'shop' && /_(Axe|Pickaxe|Fishing_Rod)$/.exec(b.key); return m ? this.T.skills.findIndex(z => z.endsWith(m[1] === 'Axe' ? ':Woodcutting' : m[1] === 'Pickaxe' ? ':Mining' : ':Fishing')) : -1 })
    this.slims = false; try {
      for (let k = 1; k < p.genes.length && Date.now() < end; k++) {
        const x = p.genes[k], s = x.k === 'buy' ? of[x.g] : -1; if (s < 0 || M.has(x)) continue; M.add(x); const S = p.snap, cost = B[x.g].gp, R = B[x.g].reqs, may = st => R.every(q => this.has(st, q)) && B[x.g].anc.every(a => this.has(st, [4, a])), works = y => y.k === 'do' && this.act(y.a).skill === s
        let m = k; while (m > 0 && S[m - 1][1].gp >= cost && may(S[m - 1][1])) m--; const y = m > 0 ? p.genes[m - 1] : null, l = p.genes.slice(); let split = null
        if (y && works(y) && !(y.u[0] === 'goal')) {      // in the middle of the step before: at the price, or at the level it asks for
          const a = S[m - 1][1], b = S[m][1], lev = R.find(q => q[0] === 0 && q[1] === s && a.xp[s] < q[2]), f = lev ? (lev[2] - a.xp[s]) / Math.max(1, b.xp[s] - a.xp[s]) : 0
          if (y.u[0] === 'gp') { const u = Math.max(1.0002 * cost, a.gp + 1.02 * f * (b.gp - a.gp)); if (u < 0.97 * y.u[2] && u > a.gp) split = [{ ...y, u: ['gp', 0, u] }, x, { ...y, u: ['gp', 0, y.u[2] - cost] }] } else if (lev && f < 0.97 && a.gp >= cost) split = [{ ...y, u: ['xp', s, lev[2] + 0.001] }, x, y]
        }
        if (!split && !p.genes.slice(m, k).some((z, j) => works(z) && S[m + j + 1][0] - S[m + j][0] > 5)) continue
        l.splice(k, 1); for (let j = m; j < k; j++) if (l[j].k === 'do' && l[j].u[0] === 'gp') l[j] = { ...l[j], u: ['gp', 0, Math.max(0, l[j].u[2] - cost), ...l[j].u.slice(3)] }; if (split) l.splice(m - 1, 1, ...split); else l.splice(m, 0, x)
        const q = this.clone(p), T0 = p.T; q.genes = l; stat.tried++; if (this.repair(q, p.T + 0.5, Math.max(0, m - 1), 3)) { p = q; stat.ok++; stat.s += T0 - q.T; k = Math.max(0, m - 1) }
      }
    } finally { this.slims = slims } return p
  }
  /* A plan as the player sees it, before it is shown: nothing bought in vain, no step for a part of a piece, small steps right before what needs them, the same thing once and not three times. secs: for all of it; what was looked at
     once is not looked at again */
  groom(p, secs = 1, hours = 24) {
    if (!(p.snap.length > p.genes.length)) return p; const S = this.groomed_ ||= { lazes: new WeakSet(), twins: new WeakMap() }, was = [this.lazes, this.twins_, this.due], t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000
    this.due = 0; try {
      p = this.useless(p, 0.4 * secs); p = this.betimes(p, Math.min(0.2 * secs, left())); p = this.waste(p, Math.min(0.25 * secs, left())); p = this.pieces(p, Math.min(0.2 * secs, left())); this.twins_ = S.twins; if (left() > 0.1) p = this.gather(p, Math.min(0.3 * secs, left()), hours); this.lazes = S.lazes; if (left() > 0.1) p = this.lazy(p, left(), hours, 300); [this.lazes, this.twins_] = was; if (left() > 0.2 * secs) p = this.useless(p, left()); return this.orderly(p, 0.4 * secs)
    } finally { [this.lazes, this.twins_, this.due] = was }
  }
  /* The same plan in an order that a player understands: what is bought in several goes with nothing in between that uses it is bought at once, and gloves are bought right before the step that wears them. A step that earns up to a
     number of GP in between has that much more in hand. It takes exactly as long; otherwise the plan stays as it is */
  orderly(p, secs = 0.6) {
    const end = Date.now() + 1000 * secs, no = this.stays_ ||= new WeakSet(); if (!(p.snap.length > p.genes.length) || !p.genes.some(x => x.k === 'glove')) return p
    const move = (p, only) => {      // the genes with the purchases of `only` (null: all) moved, and which ones these are
      const g = p.genes.slice(), N = g.length, idx = g.map((_, k) => k), moved = [], wears = (k, i) => { const l = p.uses[k]; if (l) for (const z of l) if (z === i) return true; return false }
      for (let n = N - 1; n >= 0; n--) {
        const x = g[n]; if (x.k !== 'glove' || only && !only.has(x) || no.has(x)) continue; let j = n + 1; while (j < N && !(g[j].k === 'glove' && g[j].i === x.i) && !(g[j].k === 'do' && wears(idx[j], x.i))) j++; if (j >= N || j === n + 1) continue
        const k = idx[n], paid = this.funds(p.snap[k][1]) - this.funds(p.snap[k + 1][1]); let ok = paid > 0; for (let m = n + 1; m < j && ok; m++) if (g[m].k === 'do' && (g[m].u[0] === 'goal' || g[m].u[0] === 'empty')) ok = false; if (!ok) continue
        for (let m = n + 1; m < j; m++) if (g[m].k === 'do' && g[m].u[0] === 'gp') g[m] = { ...g[m], u: g[m].u.map((v, z) => z === 2 ? v + paid : v) }
        g.splice(j - 1, 0, ...g.splice(n, 1)); idx.splice(j - 1, 0, ...idx.splice(n, 1)); moved.push(x)
      } return [g, moved]
    }
    const slims = this.slims; this.slims = false; try {
      const go = l => {      // all of them, or the halves of the list where that does not work out
        const [g, moved] = move(p, l); if (!moved.length) return; const q = this.plan(g); if (this.repair(q, p.T + 2, 0, 0) && Math.abs(q.T - p.T) < 2) { p = q; return } if (moved.length < 2) no.add(moved[0]); if (moved.length < 2 || Date.now() > end) return
        const m = moved.length >> 1; go(new Set(moved.slice(0, m))); if (Date.now() < end) go(new Set(moved.slice(m)))
      }; go(null)
    } finally { this.slims = slims } return p
  }
'''+a)
open(p,'w').write(s); print('ok')

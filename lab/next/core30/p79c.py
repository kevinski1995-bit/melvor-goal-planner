#!/usr/bin/env python3
"""p79c: long steps that a late tablet would shorten by far (Bob the Farmer for 100 Magic Tree Seeds: with Devil, from Summoning 90 on, twice as many an hour) go behind the level it needs, when the goal takes Summoning there anyway: postdate, in grind as a line of its own (hindline)"""
import sys
d=sys.argv[1]; F=d+'/search.js'; s=open(F).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
r("""  cleft(p, secs = 2) {
""","""  /* Long steps (not for money) that tablet t would shorten by far, though they stand where Summoning has not got its level yet, xp: [seconds less, step, variant with it], by what step and variants cost where Summoning has that level in plan p */
  behindhand(p, t, xp) {
    const SM = this.SUM, S = p.snap, N = p.genes.length, out = []; let j = S.findIndex(z => z[1].xp[SM] >= xp - 1); if (j < 0) j = N; const at = Math.min(j, N - 1), st = this.copy(S[j][1]); st.xp[SM] = Math.max(st.xp[SM], xp); let cost = null
    const idle = (x, k) => { const u = x.u, w = u[0] === 'sec' ? [u[3], u[4]] : u; if (w[0] === 'have') { for (let m = k + 1; m < j; m++) if ((p.uses[m] || []).includes(w[1])) return false; return true } if (w[0] !== 'xp') return false; const s = w[1], lo = S[k][1].xp[s] + 1, asks = q => q[0] === 0 && q[1] === s && q[2] > lo; for (let m = k + 1; m < j; m++) { const y = p.genes[m], rq = y.k === 'buy' ? this.T.boosts[y.g].reqs : y.k === 'item' ? this.shop.get(y.i)?.[3] : y.k === 'do' && y.a !== 'AGI' ? this.act(y.a).reqs : null; if (rq && rq.some(asks) || y.k === 'do' && y.a !== 'AGI' && this.act(y.a).skill === s && S[m + 1][0] - S[m][0] > 600) return false } return true }      // (nothing before the level is there asks for what it brings)
    p.genes.forEach((x, k) => {
      const d = S[k + 1][0] - S[k][0]; if (k >= j || x.k !== 'do' || x.a === 'AGI' || !(d > Math.max(900, 0.003 * p.T)) || this.earns(x.u) || x.h === 1 || this.rehearses(x)) return; const a = this.tier(st, x.a); if (a.kind === 'combat' || a.kind === 'course' || a.skill === SM || !a.combos || a.combos[x.c || 0].tabs.some(z => z[0] === t) || !idle(x, k)) return; if (!cost) { this.glance(p, at); cost = this.costs(p, at) }
      const own = a.combos[x.c || 0], same = (y, z) => JSON.stringify(y) === JSON.stringify(z), one = n => this.outcost(p, cost, st, a, n, x.u, d), v0 = one(x.c || 0); let b = [v0, -1]; a.combos.forEach((c, n) => { if (!c.tabs.some(z => z[0] === t) || c.gl && !own.gl || !same(c.pot, own.pot) || !same(c.cons, own.cons)) return; const v = one(n); if (v < b[0]) b = [v, n] }); if (b[1] >= 0 && 1 - b[0] / v0 > 0.25) out.push([d * (1 - b[0] / v0), x, b[1]])
    }); return out
  }
  /* seconds that one piece of what u asks for costs with variant n of action a at state st, all in all: the time, what is used up, less experience and GP on the side. d: about how long the step takes */
  outcost(p, cost, st, a, n, u, d) {
    const r = this.rec(st, a, n, this.gearFor(st, a, n, u)), v = r ? this.worth(a, r, u) : 0; if (!(v > 0)) return Infinity; let w = 1 + (r.need > 0 ? r.need * this.cf : 0); const own = u[0] === 'xp' ? u[1] : -1; for (const z of r.neg) if (z !== r.fd) w += -r.iq[z] * this.price_(p, cost, r.it[z], -r.iq[z] * d); for (const [q, y] of r.xp2) if (q !== own) w -= y * (cost.xp.get(q) || 0); w -= Math.max(0, r.gp) * cost.gp; for (let z = 0; z < r.n; z++) if (r.iq[z] > 0 && !(u[0] === 'have' && r.it[z] === u[1])) w -= r.iq[z] * this.sell[r.it[z]] * cost.gp; return Math.max(0.05, w) / v
  }
  /* the action with two tablets that trains Summoning from block k of plan p on at the least cost, the GP it brings counted (Fisherman, 1'250'000 GP an hour): a block up to xp, null: none */
  tutor(p, k, xp) {
    const SM = this.SUM, st = p.snap[k][1]; this.glance(p, k); const cost = this.costs(p, k), u = ['xp', SM, xp], d = 36000; let b = null; for (const key of this.keys) {
      const a = this.tier(st, key); if (a.kind === 'combat' || a.kind === 'course' || a.skill === SM || !a.combos || !a.reqs.every(q => q[0] === 2 || this.has(st, q))) continue; a.combos.forEach((c, n) => { if (c.tabs.length < 2 || c.pot || !c.reqs.every(q => q[0] === 2 || this.has(st, q)) || c.tabs.some(z => this.X(z[2]) > st.xp[SM] + 1)) return; const v = this.outcost(p, cost, st, a, n, u, d); if (v < (b ? b[0] : Infinity)) b = [v, a.key, n] })
    } return b ? { k: 'do', a: b[1], c: b[2], p: 1, u } : null
  }
  /* A step of many hours in five parts with variant c: each part pays for the tablets of the next (22 hours of Bob the Farmer use up tablets for 13 million GP) */
  portions(p, x, c) { const k = p.genes.indexOf(x), u = x.u, d = p.snap[k + 1][0] - p.snap[k][0], y = { ...x, c, e: undefined }; if (!(d > 14400) || u[0] !== 'have' && u[0] !== 'xp') return [y]; const a0 = this.held(p.snap[k][1], u); return [0.04, 0.12, 0.3, 0.6, 1].map(f => ({ ...y, u: [...u.slice(0, 2), f === 1 ? u[2] : a0 + f * (u[2] - a0), ...u.slice(3)] })) }
  /* The plan with those steps behind the level of the tablet, tidied up. It is longer at first more often than not (another order, other money): null, or the best of it */
  postdate(p, secs = 8) {
    const SM = this.SUM, top = this.gXp[SM], S = p.snap, N = p.genes.length, tabs = new Map(), stat = this.postdate_ = { gain: 0, n: 0, tries: 0 }; if (SM < 0 || !(top > 0) || !(S.length > N)) return null; for (const a of this.T.acts) for (const c of a.combos || []) for (const z of c.tabs || []) if (z[2] >= 60) tabs.set(z[0], z[2])
    let b = null; for (const [t, lv] of tabs) { const xp = this.X(lv); if (xp > top + 1 || S[0][1].xp[SM] >= xp - 1) continue; const l = this.behindhand(p, t, xp), w = l.reduce((s, z) => s + z[0], 0); if (w > 0.02 * p.T && !(b && b[0] >= w)) b = [w, t, xp, l] } this.look(p); if (!b) return null; stat.gain = b[0]; stat.n = b[3].length
    const xp = b[2], E = new Map(b[3].map(z => [z[1], z[2]])), g = p.genes; let j = S.findIndex(z => z[1].xp[SM] >= xp - 1); if (j < 0) j = N; const w = j > 0 ? g[j - 1] : null, own = w && this.rehearses(w) && w.u[0] === 'xp' ? w : null, as = (x, v) => ({ ...x, u: ['xp', SM, v], e: undefined, h: undefined, piece: undefined }), end = Date.now() + 1000 * secs; let k0 = g.findIndex(x => E.has(x)), best = null
    const T = [], k1 = own ? j - 1 : j; if (own) T.push(as(own, xp)); { const y = this.tutor(p, Math.min(k1, N - 1), xp); if (y && !(own && own.a === y.a && own.c === y.c)) T.push(y) } for (const y of T) {
      if (best && Date.now() > end) break; stat.tries++; const q = this.clone(p); q.genes = [...g.slice(0, k1).filter(x => !E.has(x)), y, ...[...E].flatMap(([x, c]) => this.portions(p, x, c)), ...own && own.u[2] > xp + 1 ? [own] : [], ...g.slice(j)]; const bold = this.bold, due = this.due; this.bold = true; this.due = Math.min(due || Infinity, Date.now() + 8000); let ok; try { ok = this.repair(q, 1.4 * p.T, k0, 900) } finally { this.bold = bold; this.due = due } this.look(q); if (!ok) { stat.why = q.why; continue } const z = this.excess(q, 1); if (!best || this.score(z) < this.score(best)) best = z
    } if (!best) return null; let q = best; for (const f of [z => this.lessen(z) || z, z => this.curb(z, 1, 1.05), z => this.vend(z, 1.5), z => this.medley(z, Date.now() + 1000), z => this.forgo(z, 1.5, () => {}).p, z => this.curb(z, 0.5, 1.05)]) q = f(q); return q
  }
  cleft(p, secs = 2) {
""")
open(F,'w').write(s); print('ok')

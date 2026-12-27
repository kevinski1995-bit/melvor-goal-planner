'use strict'
/* Second lower bound, strong for fights: how early can anything be reached at all?
   Every item, level, upgrade and amount of money is followed as if the whole time was spent on it alone, always with everything that can exist by then
   (each thing for itself). What is not yet reachable cannot help anyone. A real plan does these things one after the other, so it is never faster.
   Time of one action = its own time + the longest of the times its materials take (materials come from other actions; joint products are not counted twice).
   node early.js goal,goal.. [step]   step 0.03 = time grows by 3 % per step; rates of a step are those at its end */
const { Bound, BV } = require('./bound.js'), EV = 3      // EV: raise it when a new version gives better bounds, then everything is done again
class Avail extends Set { usable(c) { return c.tabs.every(t => this.has(t[0])) && (!c.pot || this.has(c.pot[0])) && c.use.every(i => this.has(i)) && c.cons.every(z => this.has(z[0])) && c.reqs.every(q => q[0] !== 3 || this.mk[q[1]] >= q[2] - 1e-9) } }
class Early extends Bound {
  /* The obstacles of an agility course are run in the order of their slots, from the first one on. So the best rate of anything is that of the best laps over the slots 0..k,
     not that of the best single obstacle. All obstacles together become one row; every product at its own best rate. */
  laps(list) {
    const T = this.T, sl = this.slotOf ||= new Map(Object.entries(T.obst).flatMap(([n, l]) => l.map(g => [T.acts[T.obs[g]], +n]))), S = [], rest = []; for (const r of list) if (r.a.kind === 'agility') { r.slot = sl.get(r.a); (S[r.slot] ||= []).push(r) } else rest.push(r)
    let n = 0; while (S[n]) n++; if (!n) return rest
    const top = f => { let x = 0; for (let k = 0; k < 60; k++) { let q = 0, t = 0, b = 0, y = x; for (let i = 0; i < n; i++) { let m = null, v = -Infinity; for (const r of S[i]) { const w = f(r) - x * r.t; if (w > v) { v = w; m = r } } q += f(m); t += m.t; if (q - x * t > b) { b = q - x * t; y = q / t } } if (!(y > x * (1 + 1e-12))) break; x = y } return x * (1 + 1e-9) }
    const all = S.slice(0, n).flat(), ids = k => [...new Set(all.flatMap(r => r[k].map(z => z[0])))], sum = (l, i) => l.reduce((t, z) => t + (z[0] === i ? z[1] : 0), 0)
    rest.push({ a: { kind: 'agility', key: 'course', reqs: [], m: -1, skill: all[0].a.skill }, t: 1, gp: top(r => r.gp), xs: ids('xs').map(s => [s, top(r => sum(r.xs, s))]), marks: ids('marks').map(s => [s, top(r => sum(r.marks, s))]), out: ids('out').map(i => [i, top(r => sum(r.out, i))]), inp: [], need: 0, mx: 0, tok: 0 }); return rest
  }
  run(goal, step = 0.03, limit = 1e9, log = 0) {
    const T = this.T, nS = this.nS, st0 = this.root(), xp = Float64Array.from(st0.xp), amt = Float64Array.from(st0.items), nI = this.nI, F = new Map(T.food), mk = new Float64Array(T.fam.length); let gp = st0.gp || 0, tau = 0
    const acts = T.acts.filter(a => a.kind !== 'combat'), fights = new Map(); for (const a of T.acts) if (a.kind === 'combat') { const k = (a.dung === undefined ? a.mon : 'D' + a.dung) + T.styles[a.style].at + T.styles[a.style].gain.map(z => z[0]); if (!fights.has(k)) fights.set(k, a) }
    const lost = (g, x) => !this.all && g.xp.every(([s, q]) => x.xp[s] >= q - 1e-6) && g.items.every(([i, q]) => x.amt[i] >= q - 1e-9) && (!g.gp || x.gp >= g.gp)
    const built = new Map(Object.entries(T.obs).map(([g, x]) => [T.acts[x], +g]))      // obstacle -> the building that allows it
    let R = null, sig = '', c = new Float64Array(nI).fill(1e18), cg = 1e18
    const lev = x => T.skills.map((_, s) => this.level(x.xp[s] + 1))
    const world = (x, t) => {           // everything there can be at time t
      const lv = lev(x), av = new Avail(); for (let i = 0; i < nI; i++) if (x.amt[i] >= 1 - 1e-9 || this.mat[i]) av.add(i); for (const [i, p] of T.gloves) if (x.gp >= p) av.add(i); else av.delete(i)
      const ok = q => q[0] === 0 ? lv[q[1]] >= this.level(q[2] + 1) : q[0] === 2 ? av.has(q[1]) : q[0] === 3 ? x.mk[q[1]] >= q[2] - 1e-9 : q[0] === 4 ? av.has('b' + q[1]) : true; av.mk = x.mk
      for (let old = -1; old !== av.size;) { old = av.size; T.boosts.forEach((b, g) => { if (b.ok && !av.has('b' + g) && x.gp >= b.gp && b.cost.every(([i, q]) => x.amt[i] >= q || this.mat[i]) && b.reqs.every(ok) && b.anc.every(h => av.has('b' + h))) av.add('b' + g) }) }
      if (process.env.NEW) { this.seen_ ||= new Set(); const l = [...av].filter(z => !this.seen_.has(z)); for (const z of l) this.seen_.add(z); if (l.length) console.log('  new at', t.toFixed(0), l.map(z => typeof z === 'number' ? T.items[z].split(':')[1] : T.boosts[+z.slice(1)].key).join(' ')) }
      return { lv, av, ok, key: lv.join() + '|' + [...av].join() + '|' + [...x.mk].map(z => Math.floor(Math.min(62, z))) + '|' + Math.round(Math.log(t + 1) * 4) }
    }
    const rates = this.rates_ = (w, t, only = null, fight = null) => {      // only, fight: which actions and fights, null = all
      this.only = w.av; this.cmods = null; const out = []
      for (const a of acts) { if (only && !only(a)) continue; if (a.kind === 'agility' ? !w.av.has('b' + built.get(a)) || w.lv[a.skill] < a.level : !a.reqs.every(w.ok)) continue; const L = w.lv[a.skill], mm = a.m >= 0 ? this.mtop(a, t, L) : { ml: 0, pool: 0 }; this.pl = mm.pool; if (a.reqs.some(q => q[0] === 1 && this.level(q[2] + 1) > mm.ml + 1)) continue; const o = this.action(a, L, Math.min(99, mm.ml + 1)), xs = [[a.skill, o.xp], ...o.xp2]; out.push({ a, t: o.t, gp: o.gp, xs, marks: [...o.marks], out: [...o.items].filter(z => z[1] > 0), inp: [...o.items].filter(z => z[1] < 0).map(z => [z[0], -z[1]]), need: 0, mx: (mm.mk || 0) * (mm.rate || 0) * (a.m >= 0), ml: mm.ml, mk1: mm.mk || 0, L, tok: this.unl[a.skill][L] / 18500 * this.cap[a.skill] * 0.0015 || 0 }); if (this.split) { const r = out[out.length - 1], l = new Map(); for (const c of a.combos || []) if (w.av.usable(c)) for (const [i, n0, l0, , n1 = 0, n2 = 0] of c.tabs) { const n = n0 + n1 + n2, x = n * o.t * 1.2001 * l0 / ((l0 + 10) / 10); if (n && !(l.get(i)?.[0] > x)) l.set(i, [x, n]) } if (l.size) r.tabs = l } if (this.split && a.kind !== 'agility' && this.split(a)) out[out.length - 1].parts = this.parts(a, L, mm, w.av) }
      const side = { gp: 0, xp: 0, fs: 0, gx: 1, pr: 1, marks: new Map() }; let some = null      // what any second of a fight can bring: money, tablets used up, marks
      for (const a of fights.values()) {
        if (fight && !fight(a) || !a.reqs.every(w.ok)) continue; for (this.cast of this.sharp && T.styles[a.style].at === 'magic' ? this.casts(w.lv[this.MAG]) : [null]) for (this.solo of this.sharp && !this.alone && !this.coarse ? [false, true] : [undefined]) { const one = m => { const o = this.kill(m, a.style, w.lv, w.av, w.av, a.dung !== undefined && !T.dung[a.dung].wear); return o && this.bears(T.mon[m], T.styles[a.style].at, w.lv, w.av) ? (side.gp = Math.max(side.gp, o.side.gp), side.fs = Math.max(side.fs, o.side.fs), side.gx = Math.max(side.gx, o.side.gx), side.pr = Math.min(side.pr, o.side.pr), side.xp = Math.max(side.xp, o.side.xp), o.side.marks.forEach((x, k) => side.marks.set(k, Math.max(x, side.marks.get(k) || 0))), some = a, o.drain && out.push({ a, t: 1, gp: o.drainGp, fm: o.drainF, xs: [...o.drain], marks: [], out: [], inp: [], need: 0, arms: o.drain.arms, ...(o.rn ? { rn: o.rn.map(z => [z[0], z[1] / o.t]) } : {}) }), o) : null }; let o
        if (a.dung === undefined) o = one(a.mon); else { const D = T.dung[a.dung]; o = { t: 0, need: 0, gp: 0, fm: 0, fo: 0, fw: 0, sn: 0, rl: 0, items: new Map(), xp: new Map(), marks: new Map() }; const A = new Map(); let nm = 0; for (const [m, n] of D.mons) { const f = one(m); if (!f) { o = null; break } nm++; if (this.sharp) { for (const z of f.arms) { const k = z[0] + '|' + z[2], y = A.get(k); if (!y) A.set(k, [z[0], n * z[1], z[2], n * z[3], 1]); else { y[1] += n * z[1]; y[3] += n * z[3]; y[4]++ } } if (f.rn) o.rn = o.rn ? o.rn.map(([i, q], h) => [i, q + n * f.rn[h][1]]) : f.rn.map(([i, q]) => [i, n * q]) } o.t += n * f.t; o.need += n * f.need; o.gp += n * f.gp; for (const z of ['fm', 'fo', 'fw', 'sn', 'rl']) o[z] += n * f[z]; for (const [s, q] of f.xp) o.xp.set(s, (o.xp.get(s) || 0) + n * q); if (D.bones && T.mon[m].bones) o.items.set(T.mon[m].bones[0], (o.items.get(T.mon[m].bones[0]) || 0) + 2 * n * T.mon[m].bones[1]) } if (o && this.sharp) { const l = [...A.values()].filter(z => z[4] === nm); if (l.length) o.arms = l.map(z => z.slice(0, 4)); else o = null } if (o) { const l = new Map(D.loot.map(([i, q]) => [i, q * 2])); this.unpack(l); for (const [i, q] of l) o.items.set(i, (o.items.get(i) || 0) + q); o.items.set(D.done, 1) } }
        if (o) out.push({ a, t: o.t, gp: o.gp, fm: o.fm, fo: o.fo, fw: o.fw, sn: o.sn, rl: o.rl, xs: [...o.xp], marks: [...(o.marks || [])], out: [...o.items].filter(z => z[1] > 0), inp: [], need: o.need, arms: o.arms, ...(o.rn ? { rn: o.rn } : {}) }) }
      } this.cast = null; this.solo = undefined
      if (some && fight) this.side_ = side; if (some) { const add = (r, t) => { r.gp += side.gp * t; r.fs = side.fs * t; r.side = side; if (side.xp) r.xs = [...r.xs, [this.SUM, side.xp * t]]; r.marks = [...side.marks].map(([k, x]) => [k, x * t]) }, r = { a: { ...some, key: 'longer fight', reqs: [], m: -1 }, t: 1, gp: 0, xs: [], marks: [], out: [], inp: [], need: 0, mx: 0, tok: 0 }; for (const o of out) if (o.a.kind === 'combat') add(o, o.t); add(r, 1); out.push(r) }
      this.only = null; return out
    }
    /* Best rate of everything. Food couples the fights: what one fight eats, another one or a kitchen brings. With a price w (seconds per hitpoint) on food the best
       single source is never beaten by a mix, whatever the price (weak duality), as long as no kitchen alone makes food cheaper than w. So the smallest result of several prices counts. */
    const G = 9, solve = l => {
      const kitchens = l.filter(r => r.a.kind !== 'combat' && r.out.some(z => F.has(z[0]))), meat = new Map(); for (const r of l) if (r.a.kind === 'combat') for (const [i] of r.out) meat.set(i, 0)
      for (const r of kitchens) if (r.inp.length === 1 && meat.has(r.inp[0][0])) { const [i, q] = r.inp[0]; let h = 0; for (const [o, x] of r.out) if (F.has(o)) h += x * F.get(o) * 10; const b = meat.get(i); if (!b || h / q > b[1]) meat.set(i, [r.t / q, h / q]) }
      for (const r of l) { r.val = r.gp; for (const [i, q] of r.out) r.val += q * (this.sell[i] || 0); r.eat = r.need; r.cook = 0; if (r.a.kind === 'combat') for (const [i, q] of r.out) { if (F.has(i)) r.eat -= q * F.get(i) * 10; const m = meat.get(i); if (m) { r.eat -= q * m[1]; r.cook += q * m[0] } } }
      const xr = new Float64Array(nS), who = []
      for (let k = 0; k < 60; k++) {
        let ch = false, wm = 1e17; const set = (i, v) => { if (v < c[i] * (1 - 1e-7)) { c[i] = v; ch = true } }
        for (const r of l) { let wait = 0, buy = 0; for (const [i, q] of r.inp) if (this.mat[i]) buy += q * this.mat[i]; else wait = Math.max(wait, q * c[i]); if (buy > r.val) wait = Math.max(wait, (buy - r.val) * cg); r.te = r.t + wait; r.own = r.val - buy }
        for (const r of kitchens) { let h = 0; for (const [o, x] of r.out) if (F.has(o)) h += x * F.get(o) * 10; wm = Math.min(wm, (r.inp.some(z => meat.has(z[0])) && !r.inp.some(z => meat.get(z[0]) && meat.get(z[0])[1] >= h * 0.999 / z[1]) ? r.t : r.te) / h) }      // meat of fights: counted there
        const bi = new Float64Array(nI).fill(1e18); let bg = 1e18
        for (let w = 0; w < G; w++) {
          const W = wm > 1e16 ? 0 : wm * w / (G - 1), li = new Float64Array(nI).fill(1e18); let lg = 1e18
          for (const r of l) { if (r.te > 1e17) continue; const te = r.a.kind !== 'combat' ? r.te : Math.max(1e-6, Math.min(r.te + W * r.need, r.te + r.cook + W * r.eat)); for (const [i, q] of r.out) if (te / q < li[i]) li[i] = te / q; if (r.own > 0 && te / r.own < lg) lg = te / r.own; r['w' + w] = te }
          for (let i = 0; i < nI; i++) if (w === 0 || li[i] > bi[i]) bi[i] = li[i]; if (w === 0 || lg > bg) bg = lg
        }
        for (let i = 0; i < nI; i++) if (bi[i] < 1e17) set(i, bi[i]); if (bg < cg * (1 - 1e-7)) { cg = bg; ch = true }
        for (const [i, , n, rq, cost] of T.shop) { if (!rq.every(this.ok_)) continue; const p = this.shop.get(i)[1]; let v = p * cg / n; for (const [j, q] of cost) v = Math.max(v, q * c[j] / n); set(i, v) } for (const [i, p, n] of T.gloves) if (n) set(i, p * cg / n)
        for (const [i, p] of T.mat) set(i, p * cg); if (!ch) break
      }
      for (let w = 0; w < G; w++) { const x = new Float64Array(nS), y = []; for (const r of l) if (r.te < 1e17) for (const [s, q] of r.xs) if (q / r['w' + w] > x[s]) { x[s] = q / r['w' + w]; y[s] = r.a.key } for (let s = 0; s < nS; s++) if (w === 0 || x[s] < xr[s]) { xr[s] = x[s]; who[s] = y[s] } }
      if (log) who.gp = l.filter(r => r.own > 0).sort((a, b) => a.w0 / a.own - b.w0 / b.own).slice(0, 4).map(r => `${r.a.key} ${(r.own / r.w0).toFixed(1)}/s t ${r.te.toFixed(1)} own ${r.t.toFixed(1)} val ${r.val.toFixed(1)}`).join('; ')
      const mr = mk.map((_, f) => Math.max(0, ...l.flatMap(r => r.te < 1e17 ? r.marks.filter(z => z[0] === f).map(z => z[1] / Math.min(r.te, r.w0)) : [])))
      return { xr, who, mr }
    }
    for (let n = 0; n < 5000; n++) {
      const dt = Math.max(5, tau * step), add = r => { const y = { mk: mk.slice(), xp: xp.slice(), amt: amt.slice(), gp: gp + (cg < 1e17 ? dt / cg : 0) }; if (r) T.fam.forEach((f, n) => { if (y.xp[this.SUM] >= f.xp) y.mk[n] += r.mr[n] * dt }); if (r) for (let s = 0; s < nS; s++) y.xp[s] += r.xr[s] * dt; for (let i = 0; i < nI; i++) if (c[i] < 1e17) y.amt[i] += dt / c[i]; return y }
      let y = add(R); for (let k = 0; k < 12; k++) { const w = world(y, tau + dt); if (w.key === sig) break; sig = w.key; this.ok_ = w.ok; this.till = Math.exp((Math.round(Math.log(tau + dt + 1) * 4) + 0.5) / 4); R = solve(this.laps(this.list = rates(w, this.till))); y = add(R); this.world = w }      // mastery as at the end of the time for which this list is used
      tau += dt; if (log && n % log === 0) console.log(tau.toFixed(0), T.skills.map((z, s) => z.slice(8, 11) + this.level(y.xp[s] + 1)).join(' '), 'gp', y.gp.toFixed(0), R.who.gp, goal.xp.map(([s]) => R.who[s] + ' ' + R.xr[s].toFixed(3)).join())
      if (lost(goal, y)) { let f = 0; for (const [s, q] of goal.xp) if (y.xp[s] > xp[s]) f = Math.max(f, (q - xp[s]) / (y.xp[s] - xp[s])); for (const [i, q] of goal.items) if (y.amt[i] > amt[i]) f = Math.max(f, (q - amt[i]) / (y.amt[i] - amt[i])); if (goal.gp && y.gp > gp) f = Math.max(f, (goal.gp - gp) / (y.gp - gp)); return tau - dt + Math.min(1, Math.max(0, f)) * dt }
      xp.set(y.xp); mk.set(y.mk); amt.set(y.amt); gp = y.gp; if (this.snap) this.snap(tau, xp, gp, amt); if (tau > limit) return tau
    } return tau
  }
}
/* everything that can exist within UB seconds */
const reachable = (T, goal, UB, step = 0.05) => { const E = new Early(T, goal); E.all = true; E.run(goal, step, UB); return E.world }
module.exports = { Early, reachable }
if (require.main === module) {       // node early.js all|goal,goal.. [step] [part/parts]: keeps the best bound in runs/bounds
  const fs = require('fs'), path = require('path'), T = JSON.parse(fs.readFileSync(__dirname + '/tables.json')), D = path.join(__dirname, '../runs/bounds'), read = f => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }, [p, m] = (process.argv[4] || '0/1').split('/').map(Number)
  fs.mkdirSync(D, { recursive: true }); const plans = Object.keys(T.goals).map(g => [g, read(path.join(__dirname, '../runs/plans', g + '.json'))]).filter(z => z[1] && z[1].seconds > 0).sort((x, y) => x[1].seconds - y[1].seconds), l = process.argv[2] === 'all' ? plans.filter(z => [...z[0]].reduce((x, c) => x + c.charCodeAt(0), 0) % m === p) : plans.filter(z => process.argv[2].split(',').includes(z[0]))
  for (const [g, pl] of l) {
    const o0 = read(path.join(D, g + '.json')); if (process.argv[2] === 'all' && o0 && o0.v === BV && o0.early && o0.ev === EV) continue      // done before
    const t = Date.now(), b = new Early(T, T.goals[g]).run(T.goals[g], +process.argv[3] || 0.05, 2 * pl.seconds, +process.env.LOG || 0), f = path.join(D, g + '.json'), o = o0 && o0.v === BV ? o0 : { goal: g, v: BV }; o.ev = EV; o.early = Math.max(b, o.early || 0); o.bound = Math.max(o.bound || 0, b); o.plan = pl.seconds; o.gap = 1 - o.bound / o.plan; fs.writeFileSync(f, JSON.stringify(o))
    console.log(g.padEnd(24), 'bound', b.toFixed(0), 'best', o.bound.toFixed(0), 'plan', pl.seconds.toFixed(0), 'gap', (100 * o.gap).toFixed(1) + ' %', ((Date.now() - t) / 1000).toFixed(0) + ' s', b > pl.seconds ? 'ABOVE THE PLAN' : '')
  }
}

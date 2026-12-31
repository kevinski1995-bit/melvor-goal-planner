#!/usr/bin/env python3
"""p78a: herbs as goods like all others, once the running game says what its plots do (T.farm, from SEMI Auto Farming by way of the mod).
kko, 31.12.: "aktuell haben wir einfach die annahme dass herbs vorhanden sind und unverkaeuflich sind. evtl. geht das besser."
- every potion asks for its herb (the tables leave them out), Bear tablets and three obstacles as well
- the plots work through what the plan needs, in this order and from the start on, whatever the player does: herbs are counted when a step asks for them (reap)
- what the plots cannot bring in time comes from pickpocketing the Merchant or from Druids, like any other material
Without T.farm nothing changes: herbs are there without end, as for all stored plans"""
import sys
D=sys.argv[1]; n=0
def patch(name,l):
    global n; f=f'{D}/{name}'; s=open(f).read()
    for a,b,*c in l:
        c=c[0] if c else 1; assert s.count(a)==c,(name,s.count(a),a[:90]); s=s.replace(a,b); n+=1
    open(f,'w').write(s)
patch('core.js',[
 ("const link = T => {","""/* The herb that each potion takes, and how many: [kind, pieces]. The tables leave them out, since Farming is not planned (extend3.js: grown). Bear tablets take one kind of eight, the bag one Sourweed */
const HERBS = ['melvorD:Garum', 'melvorD:Sourweed', 'melvorD:Mantalyme', 'melvorD:Lemontyle', 'melvorD:Oxilyme', 'melvorF:Poraxx', 'melvorF:Pigtayle', 'melvorF:Barrentoe']
const BREWS = { Melee_Accuracy: [0, 1], Melee_Evasion: [0, 1], Bird_Nest: [0, 1], Ranged_Assistance: [1, 1], Controlled_Heat: [1, 2], Hinder: [1, 1], Magic_Assistance: [2, 1], Generous_Cook: [2, 1], Seeing_Gold: [2, 1], Regeneration: [3, 1], Fishermans: [3, 2], Gentle_Hands: [3, 1], Fletching: [3, 2], Crafting: [3, 1], Famished: [3, 1], Secret_Stardust: [3, 2],
  Perfect_Swing: [4, 1], Ranged_Strength: [4, 2], Divine: [4, 1], Lucky_Herb: [4, 2], Necromancer: [4, 2], Melee_Strength: [5, 1], Elemental: [5, 1], Magic_Damage: [5, 1], Performance_Enhancing: [5, 2], Lethal_Toxins: [5, 2], Farming: [6, 1], Herblore: [6, 3], Diamond_Luck: [7, 1], Damage_Reduction: [7, 2] }
/* with T.farm (from a running game: what stands on the plots and what they yield) herbs are goods like all others: every recipe asks for its own, and obstacles cost them. Without it they are free as before */
const sown = T => {
  const on = !!T.farm; if (!!T.sown === on || !T.linked) return; Object.defineProperty(T, 'sown', { value: on, enumerable: false, configurable: true }); const I = HERBS.map(h => T.items.indexOf(h + '_Herb')), H = T.skills.indexOf('melvorD:Herblore')
  for (const a of T.acts) { if (a.kind !== 'artisan' || !a.inp) continue; const b = a.skill === H ? BREWS[a.name.replace(/_Potion~?$/, '')] : /:Bear~?$/.test(a.key) ? [0, 50] : /:Alchemists_Bag$/.test(a.key) ? [1, 1] : null; if (!b || I[b[0]] < 0) continue; const i = I[b[0]], own = a.inp.filter(z => z[0] !== i); a.inp = on ? [[i, b[1], 0, 0, 0], ...own] : own; general(a.inp) }
  for (const b of T.boosts) if (b.herbs) { const l = b.cost.filter(z => !I.includes(z[0])); b.cost = on ? [...l, ...b.herbs] : l; general(b.cost) }
}
const link = T => {"""),
 ("    this.T = link(T); const nI = T.items.length, nS = T.skills.length\n","""    this.T = link(T); sown(T); const nI = T.items.length, nS = T.skills.length; this.xpt = Float64Array.from(T.xpt); this.tilth = 0.3; this.past = 0; this.farm = T.farm ? this.fields(T.farm) : null
"""),
 ("hold: this.heaped(null), gp: 0, log: [], lax: 1 }","hold: this.heaped(null), gp: 0, log: [], lax: 1, fm: this.farm ? this.farm.start : null, hr: 0 }"),
 ("ab: b, old: s.old, lax: s.lax }","ab: b, old: s.old, lax: s.lax, fm: s.fm, hr: s.hr }"),
 ("ab: s.ab, old: s.old, lax: s.lax }","ab: s.ab, old: s.old, lax: s.lax, fm: s.fm, hr: s.hr }"),
 ("  /* copy of a state. free is shared until one of the two writes to it (see mine) */\n","""  /* T.farm: { on, free: [seconds until each herb plot is empty, ..], grow: [{ item, seed, per: seeds for one plot, yield: herbs of one harvest as of now, ms, back: seeds it gives back, mxp }, ..], ready: [[item, seconds, how many], ..] }
     The yield grows with the mastery (0.4 more each level before all boni, a fifth more at 99, where it also grows a tenth quicker), and so do the seeds that come back */
  fields(F) {
    const T = this.T, on = F.on !== false, ix = x => typeof x === 'number' ? x : T.items.indexOf(x), of = new Map(), lv = x => this.level(x), l = (on && F.grow || []).map(g => ({ ...g, i: ix(g.item), seed: ix(g.seed) })).filter(g => g.i >= 0 && g.seed >= 0 && g.yield > 0 && g.ms > 0 && !(g.level > F.level))
    l.forEach((g, j) => { const L = lv(g.mxp || 0), shape = M => (5 + 0.4 * M) * (M >= 99 ? 1.2 : 1); of.set(g.i, { j, seed: g.seed, per: g.per || 2, x: g.mxp || 0, at: M => ({ y: g.yield * shape(M) / shape(L), s: g.ms / 1000 * (M >= 99 && L < 99 ? 0.9 : 1), b: M > 15 ? (M + (M >= 99 ? 21 : 0)) / 30 : 0 }), Y: [0], B: [0], S: [] }) })
    const f = (on && F.free || []).map(x => Math.max(0, +x || 0)).sort((a, b) => a - b), mean = l.length ? l.reduce((t, g) => t + lv(g.mxp || 0), 0) / l.length : 1
    return { of, base: 20 * mean / 99, start: { f, n: l.map(() => 0), s: l.map(() => -1), d: (F.ready || []).map(z => [+z[1] || 0, ix(z[0]), +z[2] || 0]).filter(z => z[1] >= 0 && z[2] > 0), o: null } }
  }
  /* harvests of the herb z from its first one on: Y herbs together, B seeds used up together, S how long each grows. Mastery experience as in the game: 24 recipes, a third of growing time x quantity */
  tended(z, n) {
    while (z.S.length < n) { const M = this.level(z.x), { y, s, b } = z.at(M), k = z.S.length; z.S.push(s); z.Y.push(z.Y[k] + y); z.B.push(z.B[k] + z.per - b); z.x += (this.farm.base + 2.4 * M) * s * y / 6000 }
  }
  /* herb i up to `need` pieces from the plots, as far as they could be ripe at time t: with the plots as they were left by what was asked for before, and with seeds. true: some came. st.fm: f = when each plot is empty again, n = harvests of each herb so far, s = since when there are seeds of it (-1: none yet), d = crops that stood there at the start, o = the list
     for whoever plants: [what came before, herb, pieces, harvests, first planted, ripe, asked for]. Nothing in it is ever written to */
  reap(st, i, need, t) {
    let m = st.fm; const h = st.items[i]; if (!m || !(need > h + 1e-9)) return false; if (m.d.length) { let q = 0; const d = m.d.filter(z => z[1] !== i || z[0] > t || (q += z[2], false)); if (q > 0) { st.items[i] += q; m = st.fm = { ...m, d } } }
    const z = this.farm.of.get(i), want = need - st.items[i]; if (!z || !(want > 1e-9) || m.s[z.j] < 0 || !m.f.length) return st.items[i] > h + 1e-9
    const n0 = m.n[z.j], from = m.s[z.j], G = m.f.map(x => Math.max(x, from)); this.tended(z, n0 + 1); const s = z.S[n0], can = T => { let c = 0; for (const x of G) if (T - x > s * (1 - 1e-9)) c += Math.floor((T - x) / s + 1e-9); return c }; const all = can(t); if (!all) return st.items[i] > h + 1e-9
    let k = 0; const a = st.items[z.seed] - this.saved(z); this.tended(z, n0 + Math.min(all, 5000)); while (k < all && k < 5000 && z.Y[n0 + k] - z.Y[n0] < want && a - (z.B[n0 + k] - z.B[n0]) >= z.per - 1e-6) k++; if (!k) return st.items[i] > h + 1e-9
    let T1 = t; if (k < all) { let lo = 0; for (let n = 0; n < 40; n++) { const x = (lo + T1) / 2; if (can(x) >= k) T1 = x; else lo = x } } const c = G.map(x => T1 - x > s * (1 - 1e-9) ? Math.floor((T1 - x) / s + 1e-9) : 0); let over = c.reduce((p, q) => p + q, 0) - k; for (const n of G.map((x, n) => n).sort((p, q) => G[q] + c[q] * s - G[p] - c[p] * s)) if (over > 0 && c[n]) { c[n]--; over-- }
    const got = z.Y[n0 + k] - z.Y[n0], first = Math.min(...G.filter((x, n) => c[n])), n1 = m.n.slice(); n1[z.j] += k; st.items[i] += got; st.items[z.seed] = Math.max(0, st.items[z.seed] - (z.B[n0 + k] - z.B[n0]))
    st.fm = { f: G.map((x, n) => c[n] ? x + c[n] * s : m.f[n]).sort((p, q) => p - q), n: n1, s: m.s, d: m.d, o: [m.o, i, got, k, first, Math.max(...G.map((x, n) => c[n] ? x + c[n] * s : 0)), t] }; if (this.usl) this.note(i); return true
  }
  /* seeds that the goal asks for are not planted */
  saved(z) { return this.gItem ? this.gItem[z.seed] || 0 : 0 }
  /* since when there are seeds of each herb */
  sprout(st, t) { const m = st.fm; let s = null; for (const z of this.farm.of.values()) if (m.s[z.j] < 0 && st.items[z.seed] - this.saved(z) >= z.per - 1e-9) (s ||= m.s.slice())[z.j] = t; if (s) st.fm = { ...m, s } }
  /* seconds of the plan that one piece of herb i costs, if the plots are what everything waits for (tilth: how much of that is so) */
  tilled(z, st) { const m = st.fm || this.farm.start; if (!m.f.length) return BIG; const n = m.n[z.j]; this.tended(z, n + 1); return this.tilth * z.S[n] / ((z.Y[n + 1] - z.Y[n]) * m.f.length) + 0.02 }
  /* copy of a state. free is shared until one of the two writes to it (see mine) */
"""),
])
s=open(f'{D}/core.js').read(); assert 'const BIG' in s or 'BIG =' in s, 'BIG'; 
patch('core.js',[("this.fresher = undefined\n","this.fresher = this.farm = this.tilth = this.hour_ = this.past = undefined\n"),("for (const k of ['step', 'loot',","for (const k of ['farm', 'step', 'loot',")])
patch('planner.js',[
 ("    const T = this.T, earn = g.k === 'do' && this.earns(g.u)","    this.hour_ = t + this.past; const T = this.T, earn = g.k === 'do' && this.earns(g.u)"),
 ("      let have = -1; this.prices(st); if (u[0] === 'gp') {","      let have = -1; this.prices(st); if (this.farm !== null && u[0] === 'have' && this.leaf[u[1]] && !this.apart(g)) this.reap(st, u[1], u[2], t + this.past); if (u[0] === 'gp') {"),
 ("const x = h / -q; if (x <= 1e-6) { if (i === T.charge) { empty = -3; break } empty = i; break }","const x = h / -q; if (x <= 1e-6) { if (this.farm !== null && this.leaf[i] && !this.apart(g)) { const l = this.left(st, a, r, u, sec, true); if (l < 1e9 && this.reap(st, i, -q * l * 1.0001 + 1e-6, t + this.past)) { z--; continue } } if (i === T.charge) { empty = -3; break } empty = i; break }"),
 ("cost = cost.filter(([j]) => !this.mat[j]); for (const [j, x] of cost) if (st.items[j] - this.lent[j] < x * times - 1e-6) throw","cost = cost.filter(([j]) => !this.mat[j]); if (this.farm !== null) for (const [j, x] of cost) if (this.leaf[j]) this.reap(st, j, x * times + this.lent[j], this.hour_); for (const [j, x] of cost) if (st.items[j] - this.lent[j] < x * times - 1e-6) throw"),
 ("let { gp, cost } = this.bill(st, h); const out = [];","let { gp, cost } = this.bill(st, h); const out = []; if (this.farm !== null) for (const [i, q] of cost) if (this.leaf[i]) this.reap(st, i, q, this.hour_);"),
 ("    for (let k = from; k < g.length; k++) { const [t, s0] = pl.snap[k]; if (this.done(s0)) { g.length = k; break }\n","    if (this.farm !== null) { this.past = pl.snap[0][1].hr || 0; this.sprout(pl.snap[0][1], this.past) } for (let k = from; k < g.length; k++) { const [t, s0] = pl.snap[k]; if (this.done(s0)) { g.length = k; break }\n"),
 ("t2 = this.play(st, t, g[k], k, limit, null); this.shared_(st, s0) }","t2 = this.play(st, t, g[k], k, limit, null); if (this.farm !== null) { st.hr = t2 + this.past; this.sprout(st, st.hr) } this.shared_(st, s0) }"),
 ("    const [t, st] = pl.snap[g.length]; if (this.lends) { pl.T = t; return t } if (!this.done(st))","    const [t, st] = pl.snap[g.length]; if (this.farm !== null && this.goal.items) for (const [i, q] of this.goal.items) if (this.leaf[i]) this.reap(st, i, q, t + this.past); if (this.lends) { pl.T = t; return t } if (!this.done(st))"),
 ("    const H = this.brewer; if (a.skill !== H) return true; let B = this.herbal_;","    const H = this.brewer; if (a.skill !== H || this.farm !== null) return true; let B = this.herbal_;"),
 ("  brewn(st, a, r) { if (this.poolpays(st)) return BIG;","  brewn(st, a, r) { if (this.farm !== null || this.poolpays(st)) return BIG;"),
 ("      hot = false; const less = (i, x) => { if (x < ci[i]) { ci[i] = x; hot = true } }\n","      hot = false; const less = (i, x) => { if (x < ci[i]) { ci[i] = x; hot = true } }; if (rnd === 0 && this.farm !== null) for (const [i, z] of this.farm.of) less(i, this.tilled(z, st))\n"),
 ("this.enough[i] > 0 && !this.leaf[i] && A[i] > 0","this.enough[i] > 0 && (!this.leaf[i] || this.farm !== null) && A[i] > 0"),
 ("  stays(i, h) { const n = this.enough[i]; if (!(h > 1e-9) || !(n > 0) || this.leaf[i]) return false;","  stays(i, h) { const n = this.enough[i]; if (!(h > 1e-9) || !(n > 0) || this.leaf[i] && this.farm === null) return false;"),
])
print('p78a',D,n)

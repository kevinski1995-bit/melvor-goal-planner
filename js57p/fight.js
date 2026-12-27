'use strict'
/* Fighting for experience as part of a lower bound, without single monsters: seconds per experience = attack interval / (factor * mean hit), as if every attack hit, nobody ate and the next monster was there at once.
   The mean hit is a product of sums (levels, strength bonus, percentages ..), so its inverse is convex in the shares y of what is worn or active. For the experience X earned with a style and u = X * y earned with a thing:
   time >= X * f(u / X), and every tangent of f gives one linear row (engine/window.py adds them where the solution breaks them). A thing earns no more than its share of what was made: u <= need * share.
   So everything has to be paid for as a whole, and any plan, whatever it changes in between, is never faster (f is convex, the mean of several sets of equipment is not better than f of the mean). */
module.exports = W => {
  const GAIN = { melee: 4, ranged: 4, magic: 4 }
  /* own hits with a special attack or an effect of a piece against plain ones, at most */
  W.prototype.boon = function (ws, hit, at, low) {
    let f = 1; for (const mh of [40, 80, 160, 320, 640, 1280, 2560, 5000]) if (mh >= low) for (const mn of [1, mh]) for (const miv of [1500, 3000, 6000]) for (const iv of [1500, 2600, 4000]) {
      const p0 = Math.max(0, 1 - ws.reduce((s, x) => s + x.p, 0)), l = hit.length ? [...ws.map(x => ({ ...x, fx: [...x.fx, ...hit] })), ...(p0 > 0 ? [{ p: p0, n: 1, d: 0, cant: false, dmg: [['Normal', 100, 0]], fx: hit, life: 0, normal: false }] : [])] : ws; if (!l.length) return 1
      const r = this.special(l, { acc: 1e5, mh, minh: mn, hc: 1, iv, miv, fac: 1, hp: 1000, mhp: 3000, eva: 10, at, mag: 99, stun: 1.5 }); f = Math.max(f, r.D * Math.min(1, r.direct) / r.iv / ((mn + mh) / 2 / iv)) }
    return f * 1.02
  }
  /* everything that can make a fighter of this kind stronger: {name, slot, items, levels, boost, v: numbers} */
  W.prototype.kit = function (at, w) {
    const T = this.T, out = [], nm = i => T.items[i].split(':')[1], conv = (l, st = {}) => {
      const v = { S: 0, Q: 0, M: 0, N: 0, C: 0, D: 0, V: 0, F: 0, I: 0, J: 0, A: 0, P: 0, R: 0, H: {}, G: {} }, S = { melee: 'melee', ranged: 'ranged', magic: 'magic' }[at]; v.S += Math.max(0, (at === 'magic' ? st.magicDamageBonus : st[S + 'StrengthBonus']) || 0); v.A += Math.max(0, at === 'melee' ? Math.max(st.stabAttackBonus || 0, st.slashAttackBonus || 0, st.blockAttackBonus || 0) : st[at + 'AttackBonus'] || 0)
      for (const [k, x] of l) {
        if (k === 'flatAttackInterval') { if (x < 0) v.J -= x } else if (k === 'attackInterval') { if (x < 0) v.I -= x } else if (!(x > 0)) continue
        else if (k === 'maxHit' || k === at + 'MaxHit' || at === 'magic' && k.startsWith('magicMaxHit:')) v.M += x; else if (k === 'minHitBasedOnMaxHit' || k === at + 'MinHitBasedOnMaxHitSlayerTask' || at === 'magic' && k.startsWith('magicMinHitBasedOnMaxHit')) v.N += x
        else if (k === at + 'CritChance') v.C += x; else if (['damageDealtToAllMonsters', 'damageDealtToSlayerTasks', 'dungeonDamage'].includes(k)) v.D += x; else if (k === 'damageTaken') v.V += x; else if (k === 'accuracyRating' || k === at + 'AccuracyRating' || at === 'magic' && k.startsWith('magicAccuracyRating')) v.P += x; else if (k === 'attackRolls') v.R += x; else if (/^flat(Stab|Slash|Block)AttackBonus$/.test(k) && at === 'melee' || k === 'flatRangedAttackBonus' && at === 'ranged') v.A += x; else if (k === 'flatMaxHit' || k === 'flatMinHit' || at === 'magic' && /^flatMagic(Max|Min)Hit/.test(k)) v.F += x
        else if (k === 'flatMeleeStrengthBonus' && at === 'melee' || k === 'flatRangedStrengthBonus' && at === 'ranged') v.S += x; else if (k === 'meleeStrengthBonus' && at === 'melee' || k === 'rangedStrengthBonus' && at === 'ranged' || k === 'magicDamageBonus' && at === 'magic') v.Q += x
        else if (k.startsWith('flatHiddenSkillLevel:')) v.H[k.slice(21)] = (v.H[k.slice(21)] || 0) + x; else if (k === 'skillXP') v.G.all = (v.G.all || 0) + x; else if (k.startsWith('skillXP:')) v.G[k.slice(8)] = (v.G[k.slice(8)] || 0) + x
      } return v }
    const add = (name, slot, items, levels, l, st, more = {}) => out.push({ name, slot, items, levels, v: conv(l, st), ...more }), lvl = (s, L) => L > 1 ? [[s, L]] : []
    for (const e of T.eq) {
      if (e.slot === 'Weapon' && (e.atype || 'melee') !== at || e.thrown && at !== 'ranged' || !w.av.has(e.i) && !this.mat[e.i] || e.reqs.some(([s, q]) => q > w.lv[s])) continue; const slot = e.thrown ? 'Weapon' : e.slot, l = this.em(e, at), hit = (e.hit || []).filter(h => h[0].includes(at)).map(([, x, [k, ch, sz, tn]]) => [k, ch, sz, tn])
      let W_ = 0; const st = { ...e.stats }, q0 = Math.max(1, ...e.reqs.map(z => z[1])), low = 10 * (q0 + 13) * (64 + Math.max(0, st.meleeStrengthBonus || st.rangedStrengthBonus || 0)) / 640; if (slot === 'Weapon') W_ = (at === 'ranged' ? 3600 / Math.max(250, (st.attackSpeed || 4000) - 400) : 4000 / Math.max(250, st.attackSpeed || 4000)) * this.boon(e.spec || [], hit, at, low)
      const m = slot === 'Weapon' ? l : l, o = slot !== 'Weapon' && hit.length ? this.boon([], hit, at, 40) - 1 : 0; if (e.thrown || l.some(z => ['bigRon', 'slayerBow', 'stormsnap', 'obsidian'].includes(z[0]))) { if (l.some(z => z[0] === 'bigRon')) m.push && (st.meleeStrengthBonus = (st.meleeStrengthBonus || 0)); }
      const extra = l.some(z => z[0] === 'bigRon') ? [['maxHit', 90], ['minHitBasedOnMaxHit', 30]] : l.some(z => z[0] === 'stormsnap') ? [['flatRangedStrengthBonus', 160], ['flatRangedAttackBonus', 200]] : l.some(z => z[0] === 'slayerBow') ? [['maxHit', 100], ['damageDealtToAllMonsters', 100]] : []
      add(nm(e.i), slot, [e.i], e.reqs, [...m, ...extra], st, { W: W_, O: o, sp: slot === 'Weapon' ? st.attackSpeed || 4000 : 0 }); if (this.pas[e.i] && w.av.has(T.mist)) add('passive ' + nm(e.i), 'Passive', [e.i, T.mist], e.reqs, l, {}, { O: o })
    }
    for (const [l, x, , e] of T.csets) if (l.every(i => w.av.has(i) || this.mat[i])) add('set ' + l.map(nm), 'set ' + l, l, [], x, e || {})
    for (const p of T.prayers) if (p.level <= w.lv[this.PRAY]) add('prayer ' + p.name, 'prayer', [], lvl(this.PRAY, p.level), [...p.mods, ...(p.emods || []).filter(z => z[0] === 'damageTaken')], {})
    for (const p of T.cpots) if (w.av.has(p.i)) add('potion ' + nm(p.i), 'potion', [p.i], [], p.mods, {}); for (const p of T.ccons) if ((!p.at || p.at === at) && w.av.has(p.i)) add('use ' + nm(p.i), 'consumable', [p.i], [], p.mods, {})
    T.boosts.forEach((b, g) => { if (b.cm.length && b.ok && w.av.has('b' + g)) add(b.key, b.group ? 'A' + b.group : 'b' + g, [], b.reqs.filter(q => q[0] === 0 && q[2] > 0).map(q => [q[1], this.level(q[2] + 1)]), b.cm, {}, { b: g }) })
    for (const f of T.cfam) if (w.av.has(f.i)) { add('familiar ' + nm(f.i), 'familiar', [f.i], lvl(this.SUM, f.level), [...f.mods, ...(f.emods || []).filter(z => z[0] === 'damageTaken')], {}, { O: (f.hit || []).some(h => h[0].includes(at)) ? this.boon([], f.hit.filter(h => h[0].includes(at)).map(h => h[2]), at, 40) - 1 : 0 }) }
    for (const y of T.csyn) { const a = T.cfam[y.a], b = T.cfam[y.b]; if (w.av.has(a.i) && w.av.has(b.i)) { const vs = Object.create(null); for (const l of Object.values(y.vs || {})) for (const [k, x] of l) if (!(Math.abs(vs[k]) > Math.abs(x))) vs[k] = x; add('synergy ' + a.id + ' ' + b.id, 'synergy', [a.i, b.i], [], [...y.mods, ...y.task, ...Object.entries(vs), ...[...(y.emods || []), ...(y.etask || [])].filter(z => z[0] === 'damageTaken')], {}, { O: (y.hit || []).some(h => h[0].includes(at)) ? this.boon([], y.hit.filter(h => h[0].includes(at)).map(h => h[2]), at, 40) - 1 : 0 }) } }
    if (at === 'magic') { for (const z of T.auras) if (z.level <= w.lv[this.MAG] && (z.item < 0 || w.av.has(z.item))) add('aura ' + z.id, 'aura', z.item < 0 ? [] : [z.item], lvl(this.MAG, z.level), z.mods, {}); for (const z of T.curses) if (z.level <= w.lv[this.MAG]) add('curse ' + z.id, 'curse', [], lvl(this.MAG, z.level), z.mods.filter(q => q[0] === 'damageTaken'), {}); for (const s of T.spells) if (s.level <= w.lv[this.MAG]) out.push({ name: 'spell ' + s.id, slot: 'spell', items: [], levels: lvl(this.MAG, s.level), v: conv([], {}), B: s.max / 2, runes: s.runes }) }
    return out
  }
  /* monsters that somebody can be fighting: [seconds of waiting for one experience, part of a hit that arrives, evasion], and only those that are not worse than another one in everything, in a few groups with the best of each */
  W.prototype.preys = function (at, w, r) {
    this.only = w.av; const T = this.T, c = this.combatMods(at, w.lv, w.av, w.av), L = []; this.only = null; if (!c) return []; const E = k => Math.min(0, (c.v.em[k] || 0)) + Math.min(0, c.v.curse?.[k] || 0), less = Math.max(0.05, 1 + (E('evasion') + E(at + 'Evasion')) / 100), wait = Math.max(250, 3000 + (c.m.flatMonsterRespawnInterval || 0)) / 1000, G = 1 + ((c.m.skillXP || 0) + Math.max(0, ...this.cs.map(s => c.m['skillXP:' + s] || 0))) / 100
    const heal = m => !!m.area?.heal || !!m.sp?.some(x => x.life || x.fx.some(z => z[0] === 'regen')); for (const a of T.acts) if (a.kind === 'combat') { if (a.reqs.some(q => q[0] === 0 && w.lv[q[1]] < this.level(q[2] + 1) || q[0] === 2 && !w.av.has(q[1]))) continue; for (const id of a.dung !== undefined ? T.dung[a.dung].mons.map(z => z[0]) : [a.mon]) { const m = T.mon[id]; if (m && !L.some(z => z.m === m)) L.push({ m, id, q: heal(m) ? 0 : wait / (r * m.hp / 10 * G), f: T.tri[at][m.off[3]] * (1 - Math.max(0, m.res + Math.min(0, E('flatResistance'))) / 100), e: m.eva[at] * less }) } }
    const P = L.filter(z => !L.some(y => y !== z && y.q <= z.q && y.f >= z.f && y.e <= z.e && (y.q < z.q || y.f > z.f || y.e < z.e || L.indexOf(y) < L.indexOf(z)))).sort((x, y) => x.e - y.e), g = []; for (const z of P) { const o = g.at(-1); if (o && z.e <= o.e0 * 1.8) { o.q = Math.min(o.q, z.q); o.f = Math.max(o.f, z.f); o.n.push(z.id) } else g.push({ ...z, e0: z.e, n: [z.id] }) } return g
  }
  /* the items a fighter could use: they have to be followed in the program */
  W.prototype.fightItems = function (w) { const s = new Set(); for (const at of ['melee', 'ranged', 'magic']) for (const z of (w.kits ||= {})[at] ||= this.kit(at, w)) { for (const i of z.items) if (!this.mat[i]) s.add(i) } return s }
  /* columns and rows of one window. E: what the program has so far. Returns blocks for the tangents */
  W.prototype.fights = function (E) {
    const { w, k, goal, v, row, there, made, X, xs, got, buy, st0, F } = E, T = this.T, m99 = this.X(99) + 1, conv = [], goalOf = new Map(goal.xp), all = [], prey = {}, up = [5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 99]
    const styles = [[this.ATT, 'melee'], [this.STR, 'melee'], [this.DEF, 'melee'], [this.DEF, 'ranged'], [this.DEF, 'magic'], [this.RNG, 'ranged'], [this.MAG, 'magic']], r = 4      // styles that train two skills at once: both halves count with half of their time, the same as twice the experience
    for (const [s, at] of styles) {
      if (!goalOf.has(s)) continue; const kit = w.kits[at], str = at === 'melee' ? this.STR : at === 'ranged' ? this.RNG : this.MAG, aim = at === 'melee' ? this.ATT : str, x0 = st0.xp[s], bands = this.steps_.get(s), P = prey[at] ||= this.preys(at, w, r), mg = at === 'magic'
      bands.forEach((top, n) => {
        const from = n ? bands[n - 1] : x0, B = top - from; if (!(B > 0)) return; const own = this.level(top + 1) - 1, lv0 = q => q === s ? own : this.level(st0.xp[q]), Ls = lv0(str), La = lv0(aim), es = mg ? 207 + Ls : Ls + 19, ea = La + 15, base = mg ? 20 * es / 200 : es, id = `${T.skills[s].split(':')[1]} ${at} ${own}`, share = new Map(), sum = []
        // the ways to reach a level that is not trained here
        const steps = []; for (const q of new Set([str, aim])) if (q !== s) { let L1 = lv0(q); const l = up.filter(L => L > L1 && L <= w.lv[q]); steps.push([q, null, Math.min(l[0] || 100, w.lv[q] + 1) - 1 - L1]); L1 += steps.at(-1)[2]; l.forEach((L, i) => { const hi = Math.min(w.lv[q], (l[i + 1] || 100) - 1); steps.push([q, L, hi - L1]); L1 = hi }) }
        const gate = z => { const g = []; for (const [q, L] of z.levels || []) if (q === s) { if (L > own) return null } else if (this.X(L) > st0.xp[q] + 1) g.push([X[q], -m99 / (this.X(L) - 1)]); for (const i of z.items || []) if (!this.mat[i] && !(st0.items[i] >= 1)) { if (!made.has(i)) return null; g.push([there(i), -1]) } if (z.b !== undefined) g.push([buy(z.b), -1]); return g }
        const useful = kit.filter(z => { const c = z.v; return c.S || c.Q || c.M || c.N || c.C || c.D || c.V || c.F || c.I || c.J || c.A || c.P || c.R || c.H[str] || c.H[aim] || c.G.all || c.G[s] || z.W || z.O || z.B }).map(z => [z, gate(z)]).filter(z => z[1]); for (const [q, L, dL] of steps) if (dL > 0) { const z = { name: `level ${T.skills[q].split(':')[1]} ${L || 0}`, q, dL, levels: L ? [[q, L]] : [], v: null }; useful.push([z, gate(z)]) }
        P.forEach((prey, h) => {
          const x = v(`fight ${id} ${prey.n.slice(0, 3).map(i => i.split(':').pop())}`, k), t = v(`time ${id} ${h}`, k); sum.push([x, 1]); all.push([t, 1]); xs[s].push([x, 1]); got[s].push([x, 1, 0, top]); xs[this.HP].push([x, 1.33 / 4 * 1.5]); got[this.HP].push([x, 1.33 / 4 * 1.5, 0, 0])
          const fam = {}, hits = {}, slots = new Map(), J = [], lin = [], p = (o, f, u, a) => { if (a > 1e-9) (o[f] ||= []).push([u, a]) }
          for (const [z, g] of useful) {
            const u = v('u ' + z.name, k), c = z.v; if (!z.slot) row([[u, 1], [x, -1]], null, 0); if (g.length) { if (!share.has(z)) share.set(z, [g, []]); share.get(z)[1].push([u, 1 / B]) } if (z.slot) { if (!slots.has(z.slot)) slots.set(z.slot, []); slots.get(z.slot).push([u, 1]) }
            if (c) { p(fam, 'S', u, c.S / (mg ? 100 : 64)); p(fam, 'Q', u, c.Q / 100); p(fam, 'M', u, c.M / 100); p(fam, 'N', u, c.N / 100); p(fam, 'C', u, c.C / 200); p(fam, 'D', u, c.D / 100); p(fam, 'V', u, c.V / 100); p(fam, 'F', u, 10 * c.F / base); p(fam, 'G', u, ((c.G.all || 0) + (c.G[s] || 0)) / 100); p(fam, 'E', u, (c.H[str] || 0) / es); if (c.I || c.J) J.push([u, z.slot, c.I / 100, c.J]); p(hits, 'A', u, c.A / 64); p(hits, 'P', u, c.P / 100); p(hits, 'K', u, (c.H[aim] || 0) / ea); p(hits, 'R', u, c.R ? 1000 : 0) }
            if (z.W) p(fam, 'W', u, z.W - 1); if (z.O) p(fam, 'O', u, z.O); if (z.B) p(fam, 'B', u, z.B - 1); if (z.q === str) p(fam, 'E', u, z.dL / es); if (z.q === aim) p(hits, 'K', u, z.dL / ea)
          }
          for (const [q, l] of slots) row([...l, [x, -(q === 'prayer' || q === 'familiar' ? 2 : 1)]], null, 0); if (at !== 'melee') row([...(slots.get('Weapon') || []), [x, -1]], 0, null); if (mg) row([...(slots.get('spell') || []), [x, -1]], 0, null)
          // faster attacks: the logarithm of the interval lies above its chord between nothing and everything at once
          const best = f => { const g = new Map(); for (const z of J) { const q = z[1] || z[0]; if (!g.has(q)) g.set(q, []); g.get(q).push(z[f]) } let a = 0; for (const [q, l] of g) { l.sort((a, b) => b - a); a += l.slice(0, q === 'prayer' || q === 'familiar' ? 2 : 1).reduce((a, b) => a + b, 0) } return a }, vm = Math.min(4000, ...kit.filter(z => z.sp).map(z => z.sp)), v0 = at === 'ranged' ? vm - 400 : vm, A = Math.min(0.9375, best(2) * vm / v0 + best(3) / v0), sl = A > 0 ? -Math.log(1 - A) / A : 0; for (const [u, , a, b] of J) lin.push([u, -sl * (a * vm + b) / v0])
          // seconds for one experience with nothing at all; 25 ms: rounding of the interval. Attacks for one hit: at least 2 * evasion / accuracy and at least 1 + evasion / accuracy / 2
          const iv = (at === 'ranged' ? 3600 : 4000) - 25, tau = iv / 1000 / (r / 10 * prey.f * (base + 1) / 2), e = prey.e / (ea * 64), F1 = Object.values(fam), F2 = [...F1, ...Object.values(hits)], c = { x, t, w: k, wait: prey.q, F: F2, n1: F1.length, lin }; conv.push({ ...c, terms: [[tau * 2 * e, 1]] }, { ...c, terms: [[tau, 0], [tau * e / 2, 1]] })
        })
        row(sum.map(z => [z[0], 1 / B]), null, 1); for (const [g, l] of share.values()) for (const q of g) row([...l, q], null, 0)
      })
    }
    row([...all, [F, -1]], null, 0); return conv
  }
}

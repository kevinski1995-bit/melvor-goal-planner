#!/usr/bin/env python3
"""p87p.py <js/>: Denkfehler 87: what a fight is for decides what is worn. Big Ron doubles the loot (+100 %), Chapeau Noir gives 10, a Ring of Wealth 7 %, and the gear was chosen without looking at it: 5 Glacia Godswords took 78 instead of 44 h as soon as another weapon won the boss a little faster.
The wish of a variant (`lam`) has two parts now: what is wanted (#kills, #loot, #xp, nothing = half kills and half experience) and what food counts (#safe much, #fast nothing). #loot: kills times what is doubled; in a dungeon with a set for every monster only the last one counts for the chest, its loot weighs as much as the whole dungeon. In dungeons without a wish the loot weighs half, like the kills.
Fights for things are made with #loot, for what is only counted (cleared dungeons, slayer coins) with #kills, for experience with #xp. Stored steps without such a word are read by their end (`wish`), '#even' keeps the mean of both."""
import sys
J=sys.argv[1]
def rep(f,a,b,n=1):
    s=open(J+'/'+f).read(); assert s.count(a)==n,(f,s.count(a),a[:90]); open(J+'/'+f,'w').write(s.replace(a,b))
# arms.js: doubled loot as a number of its own
rep('arms.js',"'RF', 'RR', 'WS', 'RS']","'RF', 'RR', 'LU', 'WS', 'RS']"); rep('arms.js',"RF, RR, WS, RS] = KEYS","RF, RR, LU, WS, RS] = KEYS")
rep('arms.js',"case 'bigRon': {","case 'combatLootDoublingChance': case 'globalItemDoublingChance': f[LU] += x; f[PT] += SMALL[k] * x; break; case 'bigRon': {")
rep('arms.js',"LAM = [0.3, 0, 1.5, 0.3], PAY = [1, 0, 3, 1]","AIM = [0, 1, 0, 2, 3, 1, 3, 3, 2, 2, 1], LAM = [0.3, 0, 1.5, 0.3, 0.3, 0.3, 1.5, 0, 1.5, 0, 1.5], PAY = [1, 0, 3, 1, 1, 1, 3, 0, 3, 0, 3]")
rep('arms.js',"kill: lam === 3, both: lam !== 1 && lam !== 3,","wx: [0.5, 1, 0.2, 0.2][a.ofevent ? 2 : AIM[lam]], loot: (AIM[lam] === 3 ? 1 : AIM[lam] || !D && !a.of ? 0 : 0.5) * (!a.of ? 1 : a.last ? 1 / a.part : 0),")
rep('arms.js',"const e = K.kill ? 1 : (1 + f[XP] / 100) * share; return","const e = (1 + f[XP] / 100) * share; return")      # wx: weight of the experience beside the kills (side experience is worth something too, and a free place takes a piece that only brings experience)
rep('arms.js',"(K.both ? Math.sqrt(Math.max(1e-9, e)) : e)) - Math.log(1 + K.lam * need + pay)","(K.wx === 1 ? e : K.wx === 0.5 ? Math.sqrt(Math.max(1e-9, e)) : 1 - K.wx + K.wx * e)) + (K.loot ? K.loot * Math.log(1 + Math.max(0, Math.min(100, f[LU])) / 100) : 0) - Math.log(1 + K.lam * need + pay)")
# core.js
rep('core.js',"marks, kps, need, att, calls:","marks, kps, lot: dbl, need, att, calls:")
rep('core.js',"/ 100 } for (const [i, q] of D.loot) o.items.set(i, q * dbl / t);","/ 100 } o.lot = dbl; for (const [i, q] of D.loot) o.items.set(i, q * dbl / t);")
rep('core.js',"(K.both ? (Math.log(f.xp + 1e-9) + Math.log(f.kps)) / 2 : Math.log(K.kill ? f.kps : f.xp + 1e-9)) - Math.log(1 + K.lam * f.need / NUM + K.pay * pay) }","(K.wx < 1 ? (1 - K.wx) * Math.log(f.kps) : 0) + K.wx * Math.log(f.xp + 1e-9) + (K.loot ? K.loot * Math.log(f.lot) : 0) - Math.log(1 + K.lam * f.need / NUM + K.pay * pay) }")
rep('core.js',"slayer: !!D.slayer, dun: D.slayer ? 0 : D.wear ? 2 : 1 }) }","slayer: !!D.slayer, dun: D.slayer ? 0 : D.wear ? 2 : 1, of: 1, last: D.mons[D.mons.length - 1][0] === m ? 1 : 0, part: Math.max(0.01, this.T.mon[m].hp / D.mons.reduce((t, [k, n]) => t + n * this.T.mon[k].hp, 0)) }) }")
rep('core.js',"(lam ? lam === 1 ? '#fast' : lam === 2 ? '#safe' : '#kills' : '')","WISH[lam]")
rep('core.js',"ex.includes('fast') ? 1 : ex.includes('safe') ? 2 : ex.includes('kills') ? 3 : 0","lamOf(ex)")
rep('core.js',"1 = most experience, food does not matter, 2 = little food, 0 = between, 3 = most kills.","see WISH.")
rep('core.js',"const PERIL = 0.01, DEATH = 36000","""// what the equipment of a fight is chosen for (`lam` of a variant): the thing that is wanted (nothing = half kills, half experience; kills and loot: experience counts a fifth), and whether food counts much or nothing
const WISH = ['', '#fast', '#safe', '#kills', '#loot', '#xp', '#loot#safe', '#loot#fast', '#kills#safe', '#kills#fast', '#xp#safe'], lamOf = ex => Math.max(ex.includes('fast') ? 1 : 0, WISH.indexOf(['kills', 'loot', 'xp', 'safe', 'fast'].filter(w => ex.includes(w)).map(w => '#' + w).join('')))
const PERIL = 0.01, DEATH = 36000""")
# convert.js
rep('convert.js',"return { k: 'do', a, c, u: m(), p: g[4] & 1,","const e = m(); return { k: 'do', a, c: act && act.kind === 'combat' && !act.event ? this.wish(c, cn, e) : c, u: e, p: g[4] & 1,")
rep('convert.js',"  core() { return (this.T.reg","""  /* what a stored fight without a word about it chooses its equipment for, by its end: experience, loot, or the number of kills (what is only counted) */
  wish(c, name, u) {
    if (/#even/.test(name)) return c; const P = this.core(), v = P.vars[c], w = u[0] === 'sec' && u[3] !== undefined ? [u[3], u[4]] : u; if (v.lam > 2) return c
    const z = w[0] === 'xp' ? w[1] === P.SLAY ? null : [5, 1, 10] : w[0] === 'gp' ? [4, 7, 6] : w[0] === 'have' ? /^melvor/.test(this.T.items[w[1]]) || w[1] === this.T.pp ? [4, 7, 6] : [3, 9, 8] : null; return z && z[v.lam] !== v.lam ? P.vary(v, { lam: z[v.lam] }) : c
  }
  core() { return (this.T.reg""")
rep('convert.js',"a && a.kind === 'combat' ? this.core().vars[g.c].name || 'eat' : '' }","a && a.kind === 'combat' ? g.u && !a.event && this.wish(g.c, '', g.u) !== g.c ? this.core().vars[g.c].name + '#even' : this.core().vars[g.c].name || 'eat' : '' }")
# planner.js: the prices of things from fights are those of such gear
rep('planner.js',"for (const [r, c, rq, v, f] of this.fightsOf(S, a, coin && a.tasks !== undefined ? 'coins' : kind)) {","for (const [r, c, rq, v, f] of this.fightsOf(S, a, coin && a.tasks !== undefined ? 'coins' : kind || wish)) {")
rep('planner.js',", put = a => { let n = 0; for (const [r, c, rq, v, f] of this.fightsOf(",", wish = t === 'xp' ? w === this.SLAY ? '' : 'xp' : t === 'gp' ? 'loot' : t !== 'item' || ps !== undefined ? '' : coin || !/^melvor/.test(T.items[w]) ? 'kills' : 'loot', put = a => { let n = 0; for (const [r, c, rq, v, f] of this.fightsOf(")
rep('planner.js',"const X = kind === 'coins' ? [] : (S.extra ||= {})[kind + at] ??= this.extraVars(st, at, kind), L = kind && kind !== 'coins' ? []","const aim = WISHES[kind]; if (aim) kind = ''; const X = kind === 'coins' ? [] : (S.extra ||= {})[kind + at] ??= this.extraVars(st, at, kind), L = kind && kind !== 'coins' ? []")
rep('planner.js',"const lam = this.cf < 0.1 ? 1 : this.cf > 0.7 ? 2 : 0; for","const lam = a.event ? 0 : (aim || (kind === 'coins' ? WISHES.kills : kind ? WISHES.loot : [0, 1, 2]))[this.cf < 0.1 ? 1 : this.cf > 0.7 ? 2 : 0]; for")
rep('planner.js',"class Rng {","const WISHES = { loot: [4, 7, 6], kills: [3, 9, 8], xp: [5, 1, 10] }      // what the equipment of a fight is chosen for, by what the step brings (lam of a variant: food counts as usual, nothing, much)\nclass Rng {")
# search.js
rep('search.js',"for (const lam of [0, 1, 2, 3]) if (lam !== v.lam) c.push({ lam })","for (const lam of own === this.SLAY ? [0, 1, 2, 3, 8] : own >= 0 ? [0, 1, 2, 5, 10] : [0, 3, 4, 6, 7, 8]) if (lam !== v.lam) c.push({ lam })")
rep('search.js',"go(this.vary(this.vars[v], { lam: 2 }))","go(this.vary(this.vars[v], { lam: MEEK[this.vars[v].lam] }))")
s=open(J+'/search.js').read(); i=s.index('\nclass '); open(J+'/search.js','w').write(s[:i]+"\nconst MEEK = [2, 2, 2, 8, 6, 10, 6, 6, 8, 8, 10]      // the same wish of a variant (lam), but with little food"+s[i:])
print('p87p ok')

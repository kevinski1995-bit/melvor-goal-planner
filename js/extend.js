'use strict'
/* Mechanics the export from the Python catalogue leaves out, added to js/tables.json (MODEL 11):  node extend.js <folder with melvorDemo.json and melvorFull.json>
   Run it after engine/export_tables.py. Doing it twice changes nothing.
   - Multi-Tree (shop, 1'000'000 GP): two trees at once, as actions of their own with the key "tree&tree" (woodcutting.js: the longer interval counts, the faster tree gives proportionally more)
   - Runecrafting pool 25 %: +150 % base experience for runes (a.rune)
   - bonfires: +5 to +45 % base experience for 10 logs each, free with a Controlled Heat Potion (combo.bf: 1 = own logs, 2 = best logs, 3 = free with the potion, always the best one of the level)
   - Elemental Potion for Runecrafting, Performance Enhancing Potion and general equipment for Agility */
const { second } = require('./extend2.js'), fs = require('fs'), path = require('path'), FILE = path.join(__dirname, 'tables.json')
/* both files as one, every entry with its namespace, and with what the second one changes in the first */
const data = dir => {
  const D = {}, mod = []; for (const f of ['melvorDemo.json', 'melvorFull.json']) { const d = JSON.parse(fs.readFileSync(path.join(dir, f))); for (const [k, v] of Object.entries(d.data)) if (Array.isArray(v)) (D[k] ||= []).push(...v.map(x => typeof x === 'object' ? { ...x, ns: d.namespace } : x)); if (d.modifications) mod.push(d.modifications) }
  const plus = (o, a) => { for (const [k, v] of Object.entries(a || {})) o[k] = Array.isArray(v) ? [...(Array.isArray(o[k]) ? o[k] : []), ...v] : (o[k] || 0) + v; return o }
  for (const m of mod) {
    for (const k of ['items', 'pets']) for (const z of m[k] || []) { const x = D[k].find(x => x.ns + ':' + x.id === z.id); if (x && z.modifiers) x.modifiers = plus({ ...x.modifiers }, z.modifiers.add) }
    for (const s of m.skillData || []) for (const [k, l] of Object.entries(s.data)) for (const z of l) for (const d of D.skillData) if (d.skillID === s.skillID) for (const x of d.data[k] || []) if (d.ns + ':' + x.id === z.id) for (const [f, c] of Object.entries(z)) if (c && c.add) x[f] = [...(x[f] || []), ...c.add]
  }
  return D
}
/* upgrades that need a cleared dungeon: -15 % interval in nine skills for 50'000'000 GP each (MODEL 12) */
const cleared = (T, D) => {
  for (const p of D.shopPurchases) for (const u of p.purchaseRequirements || []) if (u.type === 'DungeonCompletion' && p.contains.modifiers?.skillInterval) { const b = T.boosts.find(b => b.key === `shop:${p.ns}:${p.id}`), i = T.items.indexOf('cleared:' + u.dungeonID); if (b && i >= 0 && !b.ok) { b.ok = 1; b.reqs.push([2, i, u.count]) } }
}
const extend = (T, D) => {
  cleared(T, D); if (T.ext) return second(T, D); const S = n => T.skills.indexOf('melvorD:' + n), WC = S('Woodcutting'), FM = S('Firemaking'), RC = S('Runecrafting'), AG = S('Agility'), I = id => T.items.indexOf(id), X = L => T.xpt[L - 1], item = new Map(D.items.map(i => [i.ns + ':' + i.id, i])), skill = n => D.skillData.filter(z => z.skillID === 'melvorD:' + n).map(z => z.data)
  const pot = name => [1, 2, 3, 4].map(n => ['I', 'II', 'III', 'IV'][n - 1]).map(n => { const id = [...item.keys()].find(k => k.endsWith(`:${name}_Potion_${n}`)); return { id, n: `${name}_Potion_${n}`, i: I(id), ch: item.get(id).charges, d: item.get(id) } }).filter(z => z.i >= 0)
  // two trees
  const g = T.boosts.findIndex(b => b.key === 'shop:melvorD:Multi_Tree'), W = T.acts.map((a, n) => [a, n]).filter(z => z[0].skill === WC && z[0].kind === 'gather'); T.multi = g
  for (let x = 0; x < W.length; x++) for (let y = x + 1; y < W.length; y++) { const [a, n] = W[x], [b, m] = W[y], key = a.id + '&' + b.id; T.tiers[key] = [T.acts.length]; T.pname[key] = `${a.name} + ${b.name}`; T.acts.push({ key, id: key, name: `${a.name} + ${b.name}`, skill: WC, kind: 'gather', level: Math.max(a.level, b.level), reqs: [...(a.level > b.level ? a : b).reqs, [4, g, 1]], ms: Math.max(a.ms, b.ms), mint: 0, xp: a.xp + b.xp, gp: 0, m: a.m, inp: [], out: [...a.out, ...b.out], pair: [n, m] }) }
  // runes
  for (const a of T.acts) if (a.skill === RC && /_Rune$/.test(a.id)) a.rune = 1
  T.elem = ['Air', 'Water', 'Earth', 'Fire'].map(n => I(`melvorD:${n}_Rune`)); const EP = pot('Elemental'); for (const a of T.acts) if (a.rune) { const base = a.combos.filter(c => !c.pot); for (const p of EP) for (const c of base) a.combos.push({ ...c, name: p.n + c.name, mods: [...c.mods, ['elementalRuneChance', p.d.modifiers.elementalRuneChance], ['elementalRuneQuantity', p.d.modifiers.elementalRuneQuantity || 1]], pot: [p.i, p.ch] }) }
  // bonfires
  const logs = skill('Firemaking').flatMap(d => d.logs || []).filter(l => l.baseBonfireInterval).sort((a, b) => a.level - b.level); T.bonfire = logs.map(l => [I(l.logID), l.level, l.baseBonfireInterval, l.bonfireXPBonus, l.bonfireCost || 10]); const HP = pot('Controlled_Heat')
  for (const a of T.acts) if (a.skill === FM) { a.bf = T.bonfire.findIndex(z => z[0] === a.log); const base = a.combos.slice(); for (const c of base) { a.combos.push({ ...c, name: c.name + '+Bonfire', bf: 1 }, { ...c, name: c.name + '+Best_Bonfire', bf: 2 }); if (!c.pot) for (const p of HP) a.combos.push({ ...c, name: p.n + c.name, bf: 3, pot: [p.i, p.ch] }) } }
  // agility: potion and the equipment that counts for every skill
  T.agipot = pot('Performance_Enhancing').map(p => ({ name: p.n, reqs: [], tabs: [], mods: p.d.modifiers.skillInterval.filter(z => z.skillID === 'melvorD:Agility').map(z => ['skillInterval', z.value]), use: [], cons: [], pot: [p.i, p.ch] }))
  const ALL = new Set(['skillXP', 'nonCombatSkillXP', 'masteryXP', 'skillInterval']), seen = new Map(); for (const a of T.acts) for (const q of a.gear || []) if (!seen.has(q[0])) seen.set(q[0], q)
  T.agigear = []; for (const [i, q] of seen) { const m = item.get(T.items[i])?.modifiers || {}, l = []; for (const [k, v] of Object.entries(m)) if (ALL.has(k)) for (const z of Array.isArray(v) ? v : [v]) { if (typeof z === 'number') l.push([k, z]); else if (!z.skillID && !z.actionID || z.skillID === 'melvorD:Agility') l.push([k, z.value]) } if (l.some(z => z[0] === 'skillInterval' ? z[1] < 0 : z[1] > 0)) T.agigear.push([i, q[1], l, q[3]]) }
  T.ext = 1; return library(hard(singles(second(T, D))))
}
/* level 99 of every single skill (the tables of the export end at 90, except for Slayer and Prayer), and with all its masteries */
const singles = T => { for (const [g, z] of Object.entries(T.goals)) { const m = /^([a-z]+)90$/.exec(g); if (m && m[1] !== 'all') T.goals[m[1] + '99'] ||= { ...z, label: z.label.replace(/ 90$/, ' 99'), xp: [[z.xp[0][0], 13034431]] } }
  for (const [g, z] of Object.entries(T.goals)) { const m = /^([a-z]+)99$/.exec(g), l = m && m[1] !== 'all' ? T.goals.all99m.mxp.filter(([q]) => T.mskill[q] === z.xp[0][0]) : []; if (l.length) T.goals[g + 'm'] ||= { ...z, label: z.label + ' + Masteries', mxp: l } } return over(T) }
/* the same goals for players with a mod that lets the mastery pool overflow (by +900 %): nothing of it gets lost, and the pool can pay every level */
const over = T => { for (const [g, z] of Object.entries(T.goals)) if (/99m$/.test(g)) T.goals[g + '_over'] ||= { ...z, label: z.label + ' (Mastery Pool Can Overflow)', pools: 10 }; return T }
/* single items that take months: a short search gets them far too late (over 3'000 hours in the mod), so they have a stored plan, too. The goal is called item_<name without namespace> */
const HARD = 'Ancient_Platebody_T_G Ancient_Platelegs_T_G Guardian_Amulet Dragon_Enhancement_Superior Gods_Enhancement_Superior Burning_Madness_Gloves Relentless_Fury_Gloves Relentless_Fury_Ring Poison_Virulence_Gloves Spiked_Shell_Gloves Gods_Enhancement_3_Augmented Gods_Enhancement_Scroll_Augmented Gods_Enhancement_2_Augmented Undead_Essence Gods_Enhancement_1_Augmented Desecrated_Bones Spiked_Shell_Ring Poison_Essence Burning_Madness_Ring Tormented_Ring Poison_Virulence_Ring Shield_Of_Magic_Power Shield_Of_Ranged_Power Ring_Of_Power Shield_Of_Melee_Power Slayer_Upgrade_Kit_Master Cursed_Hands Slayer_Wizard_Robes_Master Slayer_Leather_Body_Master Stinging_Essence Burning_Essence Tough_Shell Worm_Spike Deadeye_Amulet Warlock_Amulet'.split(' ')
const hard = T => { for (const n of HARD) { const i = T.items.findIndex(x => x.split(':')[1] === n); if (i >= 0) T.goals['item_' + n] ||= { label: n.replace(/_/g, ' '), xp: [], items: [[i, 1]], gp: 0, mxp: [], buy: [], lost: [] } } return T }
/* the library: single things that a player may want and that a short search gets too late (js/lib.json, over 20 hours in the mod): a piece of an item, a mastery at 50 and 99, an upgrade. Goals with lib: 1, their stored plans (js/lib.js) have no list
   of events. The names: item_<name>, mast_<name>50, mast_<name>99, own_<key of the upgrade>, pool_<skill>_<percent of the pool without other mods>,
   dung_<name>_<how many times> */
const library = T => {
  const f = path.join(__dirname, 'lib.json'); if (!fs.existsSync(f)) return T; const L = JSON.parse(fs.readFileSync(f)), put = (g, z) => { T.goals[g] ||= { label: g.replace(/^[a-z]+_/, '').replace(/_/g, ' '), xp: [], items: [], gp: 0, mxp: [], buy: [], lost: [], loot: 1800, lib: 1, ...z } }, nick = x => x.split(':').slice(1).join('_')
  for (const x of L.items) { const i = T.items.indexOf(x); if (i >= 0) put('item_' + nick(x), { items: [[i, 1]] }) } for (const [l, at] of [[L.mast50, 50], [L.mast99, 99]]) for (const x of l) { const m = T.mids.indexOf(x); if (m >= 0) put('mast_' + nick(x) + at, { mxp: [[m, T.xpt[at - 1]]], lib: at }) }
  T.skills.forEach((x, s) => { if (T.nm[s] > 0 && s < 15) for (const q of L.pools || []) put('pool_' + nick(x) + '_' + q, { fill: [[s, q * 5000 * T.nm[s]]], lib: q, label: 'Mastery Pool ' + nick(x) + ' ' + q + ' %' }) })
  T.items.forEach((x, i) => { const n = x.startsWith('cleared:') && x.split(':')[2]; if (n && T.goals['dung_' + n]) for (const [q, not] of L.clears || []) if (!not.includes(n)) put('dung_' + n + '_' + q, { items: [[i, q]], lib: q, label: n.replace(/_/g, ' ') + ' ' + q + ' times' }) })
  /* what the tasks of the town ask for (lab/tools/mktasks.py): many pieces of one item, a dungeon many times, several things at once (names that end with a letter: no levels of one thing) */
  for (const [x, l] of L.many || []) { const i = T.items.indexOf(x); if (i >= 0) for (const q of l) put('many_' + nick(x) + '_' + q, { items: [[i, q]], lib: q, label: q + ' ' + nick(x).replace(/_/g, ' ') }) }
  for (const [x, l] of L.times || []) { const i = T.items.indexOf('cleared:' + x); if (i >= 0) for (const q of l) put('dung_' + nick(x) + '_' + q, { items: [[i, q]], lib: q, label: nick(x).replace(/_/g, ' ') + ' ' + q + ' times' }) }
  for (const [n, l] of L.tasks || []) { const items = [], xp = []; for (const [k, q] of l) if (k.startsWith('skill:')) xp.push([T.skills.indexOf(k.slice(6)), q]); else items.push([T.items.indexOf(k), q]); if ([...items, ...xp].every(z => z[0] >= 0)) put('task_' + n, { items, xp, label: 'Task ' + n }) }
  /* skills that are trained together, all of them to the same level: [names of their own goals, level] */
  for (const [l, L99] of L.groups || []) { const xp = l.map(k => (T.goals[k + 99] || { xp: [] }).xp[0]).filter(z => z).map(z => [z[0], T.xpt[L99 - 1]]); if (xp.length === l.length) put('grp_' + l.join('_') + '_' + L99, { xp, label: l.join(' + ') + ' ' + L99 }) }
  for (const x of L.own) { const b = T.boosts.findIndex(b => b.key === x); if (b >= 0) put('own_' + x.replace(/melvor[A-Z]\w*:/g, '').replace(/:/g, '_'), { own: [b] }) } return T
}
/* what two trees share is not stored twice */
const link = T => { if (!T.ext || T.linked) return T; for (const a of T.acts) if (a.pair) { const [x, y] = a.pair.map(n => T.acts[n]); for (const k of ['boost', 'mast', 'pool', 'side', 'fams', 'gear', 'combos', 'sets']) if (x[k]) a[k] = x[k]; a.two = [x, y] } Object.defineProperty(T, 'linked', { value: true, enumerable: false }); return T }
module.exports = { extend, link, data, singles, over, hard, library }
if (require.main === module) {
  const T = JSON.parse(fs.readFileSync(FILE)), n = T.acts.length; extend(T, data(process.argv[2])); console.log(T.acts.length - n, 'pairs of trees,', T.acts.filter(a => a.rune).length, 'runes,', T.bonfire.length, 'bonfires,', T.agipot.map(p => p.name + ' ' + JSON.stringify(p.mods)).join(' '), '| agility gear', T.agigear.map(q => T.items[q[0]].split(':')[1] + ' ' + q[1] + ' ' + q[2].map(z => z.join(' ')).join(',')).join('; '))
  const s = JSON.stringify(T); fs.writeFileSync(FILE + '.tmp', s); fs.renameSync(FILE + '.tmp', FILE); fs.writeFileSync(FILE + '.gz', require('zlib').gzipSync(s, { level: 9 })); console.log((s.length / 1e6).toFixed(1), 'MB')
}

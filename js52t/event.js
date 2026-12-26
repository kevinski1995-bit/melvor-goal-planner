'use strict'
/* The event "Impending Darkness": five rounds through the four hardest slayer areas, 5 to 8 random monsters in each, the last of them a boss of the mist, and Bane at the end of every round.
   Before every round one of three offered passives has to be taken, which all enemies keep until the end. Rewards after the rounds: three shields, a ring, a book; at the end a pet.
   One action, put together from its parts (T.event.parts = [[how often, action], ..]): gear and kind of attack change between the monsters, which takes the upgrade Dungeon Equipment Swapping. */
const N = 6.5      // monsters in an area, on average
/* what the passives do to a monster: percentages of a kind add up; heal = [turns, percent of the current hitpoints], sick = chance that an attack takes one percent of the maximum hitpoints */
const PASSIVES = {
  1: { hit: 10, speed: -10, eva: -10 }, 2: { flat: 2000, hit: -10 }, 3: { hit: 20, hp: -10 }, 4: { least: 0.4, heal: [2, 4] }, 5: { speed: -5, imm: 'slow' }, 6: { imm: 'stun' }, 7: { leech: 15, sick: 0.15 }, 8: { res: 15, eva: 15 },
  9: { hit: 20, acc: 20 }, 10: { hp: 10, touch: [['dotMaxHP', 0.5, 10, 10]] }, 11: { touch: [['frost', 0.5, 3, 2], ['dotCurrentHP', 0.5, 15, 2.5]] }, 12: { area: 5 }
}, BOSS = { hp: 20, res: 20, speed: -20, acc: 20, eva: 20 }, LIT = r => ({ flat: 500 * (r + 1), sick: 0.3 + 0.05 * r, each: 1 })
const under = (m, l) => {
  const z = { hit: 0, speed: 0, eva: 0, hp: 0, acc: 0, flat: 0 }; m = { ...m, off: m.off.slice(), eva: { ...m.eva } }
  for (const p of l) for (const [k, x] of Object.entries(p)) {
    if (k in z) z[k] += x; else if (k === 'res') m.res += x; else if (k === 'leech') m.leech = (m.leech || 0) + x; else if (k === 'sick') m.afflict = 1 - (1 - (m.afflict || 0)) * (1 - x); else if (k === 'least') m.least = x; else if (k === 'each') m.each = 1; else if (k === 'imm') m.imm = [...new Set([...m.imm || [], x])]
    else if (k === 'touch') m.touch = [...m.touch || [], ...x]; else if (k === 'heal') m.regrow = x; else if (k === 'area' && m.area) m.area = { ...m.area, mag: m.area.mag + x }
  }
  m.hp = Math.floor((m.hp + z.flat) * (1 + z.hp / 100)); m.off[0] = Math.floor(m.off[0] * (1 + z.acc / 100)); m.off[1] = Math.floor(m.off[1] * (1 + z.hit / 100)); m.off[2] = Math.round(m.off[2] * (1 + z.speed / 100) / 50) * 50; for (const k in m.eva) m.eva[k] = Math.floor(m.eva[k] * (1 + z.eva / 100)); return m
}
/* Of three offered passives the most harmless one is taken, in the order of the guide in the game's wiki (Impending Darkness Event/Guide, "Enemy Passives Tier List"): from 12, 11, 10 .. that are left that is on average the 3rd of the order, then the 4th and so on */
const ORDER = [6, 3, 9, 2, 10, 8, 11, 5, 12, 1, 7, 4], TAKEN = ORDER.slice(2, 7)
const BANE = {      // as the monsters of the tables; the kind of attack is random, and only the same kind hurts it
  Bane: { name: 'Bane', hp: 14000, res: 40, off: [64576, 402, 3000], sp: [{ p: 0.4, n: 1, d: 0.05, cant: false, dmg: [['AFixed', 60, 60]], fx: [['weak', 1, { accuracyRating: -30, evasion: -30, flatResistance: -30 }, 0]], breath: false, life: 0, normal: false, id: 'melvorF:FragileMind' }, { p: 0.25, n: 2, d: 0.2, cant: false, dmg: [['Normal', 100, 0]], fx: [['haste', 1, -20, 2]], breath: false, life: 0, normal: false, id: 'melvorF:UnknownThreat' }, { p: 0.0857, n: 1, d: 0.05, cant: false, dmg: [], fx: [['guard', 1, { evasion: 30 }, 5], ['regen', 1, 20, 18]], breath: false, life: 0, normal: true, id: 'melvorF:MistWalk' }, { p: 0.2, n: 12, d: 0.3, cant: true, dmg: [['AMaxHP', 0.5, 0.5]], fx: [['stun', 0.5, 20, 2, 2.5]], breath: false, life: 0, normal: false, id: 'melvorF:Suffocate' }] },
  BaneInstrumentOfFear: { name: 'Bane, Instrument of Fear', hp: 16000, res: 50, off: [64576, 402, 3000], sp: [{ p: 0.3, n: 1, d: 0.05, cant: false, dmg: [['AFixed', 60, 60]], fx: [['weak', 1, { accuracyRating: -30, evasion: -30, flatResistance: -30 }, 0]], breath: false, life: 0, normal: false, id: 'melvorF:FragileMind' }, { p: 0.1, n: 1, d: 0.05, cant: false, dmg: [], fx: [['guard', 1, { evasion: 30 }, 5], ['regen', 1, 20, 18]], breath: false, life: 0, normal: true, id: 'melvorF:MistWalk' }, { p: 0.2, n: 12, d: 0.3, cant: true, dmg: [['AMaxHP', 0.5, 0.5]], fx: [['stun', 0.5, 20, 2, 2.5]], breath: false, life: 0, normal: false, id: 'melvorF:Suffocate' }, { p: 0.3, n: 8, d: 0.3, cant: false, dmg: [['AFixed', 80, 80]], fx: [['dotCurrentHP', 0.2, 15, 2.5]], breath: false, life: 0, normal: false, id: 'melvorF:OverwhelmingPower' }] }
}
const event = (T, taken = TAKEN) => {
  const I = i => T.items.indexOf(i), id = 'melvorF:Impending_Darkness', key = 'dungeon:' + id, AREAS = [['UnhallowedWasteland', []], ['Dark_Waters', []], ['Shrouded_Badlands', [[2, I('melvorF:Blazing_Lantern'), 1]]], ['Perilous_Peaks', [[2, I('melvorF:Climbing_Boots'), 1]]]], done = 'cleared:' + id
  const clone = m => ({ ...m, loot: [], lc: 0, bones: null, gp: 0, canSlayer: false, pets: undefined }), parts = [], dung = (n, mons, reqs, pick = 0) => { const d = T.dung.length; T.dung.push({ id: `${id}/${n}`, name: n, mons, loot: [], done: -1, bones: false, slayer: 1 }); parts.push([1, { key: `${key}/${n}`, name: n, kind: 'combat', level: 1, reqs, dung: d, slayer: false, mon: key, pick }]) }
  if (I(done) < 0) { T.items.push(done); T.sell.push(0) } for (let r = 0; r < 5; r++) {
    const on = taken.slice(0, r + 1).map(p => PASSIVES[p])
    for (const [area, reqs] of AREAS) {
      const l = Object.entries(T.mon).filter(([k, m]) => m.area && m.area.id === area && !/^(sh|mist|dark):/.test(k)).map(z => z[0]), mons = []; for (const k of l) for (const [q, x] of [['', N - 1], ['+', 1]]) { T.mon[`dark:${r}${q}:${k}`] = under(clone(T.mon[k]), [...on, LIT(r), ...q ? [BOSS] : []]); mons.push([`dark:${r}${q}:${k}`, x / l.length]) } dung(`${r + 1}/${area}`, mons, reqs)
    }
    const b = r < 4 ? 'Bane' : 'BaneInstrumentOfFear', L = []; for (const at of ['melee', 'ranged', 'magic']) { const k = `dark:${r}:${b}:${at}`; T.mon[k] = under({ ...clone(BANE[b]), eva: { melee: 64576, ranged: 64576, magic: 64576 }, off: [...BANE[b].off, at], atype: at, frost: false, special: true, sp: BANE[b].sp, boss: true, afflict: 0.5, clv: 1000, mlv: 1000, area: null, passive: [], imm: ['stun', 'slow', 'curse'] }, on); L.push([k, 1 / 3]) } dung(`${r + 1}/${b}`, L, [], 1)
  }
  const S = T.skills.indexOf('melvorD:Slayer'), reqs = [[0, S, T.xpt[94]], [2, I('cleared:melvorF:Into_the_Mist'), 1], [2, I('upgrade:Dungeon_Equipment_Swapping'), 1], [2, I('upgrade:Map_To_The_Unhallowed_Wasteland'), 1], [2, I('melvorF:Climbing_Boots'), 1], [2, I('melvorF:Blazing_Lantern'), 1]], loot = ['Shield_Of_Melee_Power', 'Shield_Of_Ranged_Power', 'Shield_Of_Magic_Power', 'Ring_Of_Power'].map(n => [I('melvorF:' + n), 1])
  const pillar = T.boosts.findIndex(b => b.key === 'pillar:PillarofCombat'); if (pillar < 0) throw new Error('no Pillar of Combat'); reqs.push([4, pillar, 1])      // its 5 points against the healing of the Unhallowed Wasteland are the last ones to 100: without them the strongest foes of the last rounds heal faster than anybody hits
  T.mon[key] = { name: 'Impending Darkness', hp: 1, res: 0, atype: 'melee', loot, lc: 1, bones: null, gp: 0, frost: false, special: false, off: [1, 1, 4000, 'melee'], eva: { melee: 1, ranged: 1, magic: 1 }, clv: 0, mlv: 0, canSlayer: false }
  T.goals.dung_Impending_Darkness = { label: 'Impending Darkness', xp: [], items: [[I(done), 1]], gp: 0, mxp: [], buy: [], lost: [] }
  T.event = { parts, done: I(done), pet: (T.petDung[id] || [-1])[0], loot }; const k = `${key}:Slash`; T.tiers[k] = [T.acts.length]; T.acts.push({ key: k, id: k, name: 'Impending Darkness', skill: T.styles.Slash.gain[0][0], kind: 'combat', level: 1, reqs, mon: key, event: 1, style: 'Slash', slayer: false })
}
module.exports = { event, under, PASSIVES, BOSS, LIT, ORDER }

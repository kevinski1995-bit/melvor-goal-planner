'use strict'
/* The event "Impending Darkness": five rounds through the four hardest slayer areas, 5 to 8 random monsters in each, the last of them a boss of the mist, and Bane at the end of every round.
   Before every round one of three offered passives has to be taken, which all enemies keep until the end. Rewards after the rounds: three shields, a ring, a book; at the end a pet.
   One action per fighting style, put together from its parts (a.parts = [[how often, action], ..]): the gear may change between the areas. */
const N = 6.5      // monsters in an area, on average
/* what the passives do to a monster; from the most harmless on (measured with good equipment at level 99, js/event_order.js) */
const PASSIVES = {
  1: m => { m.off[1] *= 1.1; m.off[2] *= 0.9; for (const k in m.eva) m.eva[k] *= 0.9 }, 2: m => { m.hp += 2000; m.off[1] *= 0.9 }, 3: m => { m.off[1] *= 1.2; m.hp *= 0.9 }, 4: m => { m.off[1] *= 1.4; heal(m, 2, 4) },
  5: m => { m.off[2] *= 0.95; imm(m, 'slow') }, 6: m => imm(m, 'stun'), 7: m => { m.leech = (m.leech || 0) + 15; m.afflict = true }, 8: m => { m.res += 15; for (const k in m.eva) m.eva[k] *= 1.15 },
  9: m => { m.off[1] *= 1.2; m.off[0] *= 1.2 }, 10: m => { m.hp *= 1.1; m.touch = [...m.touch || [], ['dotMaxHP', 0.5, 10, 10]] }, 11: m => { m.touch = [...m.touch || [], ['frost', 0.5, 3, 2], ['dotCurrentHP', 0.5, 15, 2.5]] },
  12: m => { if (m.area) m.area = { ...m.area, mag: m.area.mag + 5 } }
}
const imm = (m, k) => { m.imm = [...new Set([...m.imm || [], k])] }, heal = (m, n, q) => { m.area = { ...m.area || { id: '', mods: [], mag: 0, poison: false } }; m.area.heal ||= [n, q] }
/* Of three offered passives the most harmless one is taken: from 12, 11, 10 .. that are left that is on average the 3rd of the order, then the 4th and so on */
const ORDER = [6, 12, 5, 11, 1, 7, 10, 3, 2, 9, 8, 4], TAKEN = ORDER.slice(2, 7)
const BANE = {      // as the monsters of the tables; the kind of attack is random, and only the same kind hurts it
  Bane: { name: 'Bane', hp: 14000, res: 40, off: [64576, 402, 3000], sp: [{ p: 0.4, n: 1, d: 0.05, cant: false, dmg: [['AFixed', 60, 60]], fx: [['weak', 1, { accuracyRating: -30, evasion: -30, flatResistance: -30 }, 0]], breath: false, life: 0, normal: false, id: 'melvorF:FragileMind' }, { p: 0.25, n: 2, d: 0.2, cant: false, dmg: [['Normal', 100, 0]], fx: [['haste', 1, -20, 2]], breath: false, life: 0, normal: false, id: 'melvorF:UnknownThreat' }, { p: 0.0857, n: 1, d: 0.05, cant: false, dmg: [], fx: [['guard', 1, { evasion: 30 }, 5], ['regen', 1, 20, 18]], breath: false, life: 0, normal: true, id: 'melvorF:MistWalk' }, { p: 0.2, n: 12, d: 0.3, cant: true, dmg: [['AMaxHP', 0.5, 0.5]], fx: [['stun', 0.5, 20, 2, 2.5]], breath: false, life: 0, normal: false, id: 'melvorF:Suffocate' }] },
  BaneInstrumentOfFear: { name: 'Bane, Instrument of Fear', hp: 16000, res: 50, off: [64576, 402, 3000], sp: [{ p: 0.3, n: 1, d: 0.05, cant: false, dmg: [['AFixed', 60, 60]], fx: [['weak', 1, { accuracyRating: -30, evasion: -30, flatResistance: -30 }, 0]], breath: false, life: 0, normal: false, id: 'melvorF:FragileMind' }, { p: 0.1, n: 1, d: 0.05, cant: false, dmg: [], fx: [['guard', 1, { evasion: 30 }, 5], ['regen', 1, 20, 18]], breath: false, life: 0, normal: true, id: 'melvorF:MistWalk' }, { p: 0.2, n: 12, d: 0.3, cant: true, dmg: [['AMaxHP', 0.5, 0.5]], fx: [['stun', 0.5, 20, 2, 2.5]], breath: false, life: 0, normal: false, id: 'melvorF:Suffocate' }, { p: 0.3, n: 8, d: 0.3, cant: false, dmg: [['AFixed', 80, 80]], fx: [['dotCurrentHP', 0.2, 15, 2.5]], breath: false, life: 0, normal: false, id: 'melvorF:OverwhelmingPower' }] }
}
const event = (T, taken = TAKEN) => {
  const I = i => T.items.indexOf(i), id = 'melvorF:Impending_Darkness', key = 'dungeon:' + id, AREAS = [['UnhallowedWasteland', []], ['Dark_Waters', []], ['Perilous_Peaks', [[2, I('melvorF:Climbing_Boots'), 1]]], ['Shrouded_Badlands', [[2, I('melvorF:Blazing_Lantern'), 1]]]], done = 'cleared:' + id
  const clone = m => ({ ...m, off: m.off.slice(), eva: { ...m.eva }, loot: [], lc: 0, bones: null, gp: 0, canSlayer: false, pets: undefined }), whole = m => { m.hp = Math.floor(m.hp); m.off = [Math.floor(m.off[0]), Math.floor(m.off[1]), Math.round(m.off[2] / 50) * 50, m.off[3]]; for (const k in m.eva) m.eva[k] = Math.floor(m.eva[k]); return m }
  const boss = m => { m.hp *= 1.2; m.res += 20; m.off[2] *= 0.8; m.off[0] *= 1.2; for (const k in m.eva) m.eva[k] *= 1.2 }, parts = [], dung = (n, mons, reqs, style) => { const d = T.dung.length; T.dung.push({ id: `${id}/${n}`, name: n, mons, loot: [], done: -1, bones: false, slayer: 1 }); parts.push([1, { key: `${key}/${n}`, name: n, kind: 'combat', level: 1, reqs, dung: d, slayer: false, mon: key, style }]) }
  if (I(done) < 0) { T.items.push(done); T.sell.push(0) } for (let r = 0; r < 5; r++) {
    const on = taken.slice(0, r + 1), all = m => { for (const p of on) PASSIVES[p](m); return whole(m) }
    for (const [area, reqs] of AREAS) {
      const l = Object.entries(T.mon).filter(([k, m]) => m.area && m.area.id === area && !/^(sh|mist|dark):/.test(k)).map(z => z[0]), mons = []; for (const k of l) for (const [q, x] of [['', N - 1], ['+', 1]]) { const m = clone(T.mon[k]); m.afflict = true; if (q) boss(m); T.mon[`dark:${r}${q}:${k}`] = all(m); mons.push([`dark:${r}${q}:${k}`, x / l.length]) } dung(`${r + 1}/${area}`, mons, reqs)
    }
    const b = r < 4 ? 'Bane' : 'BaneInstrumentOfFear'; for (const [at, style] of [['melee', 'Slash'], ['ranged', 'Rapid'], ['magic', 'Magic']]) { const k = `dark:${r}:${b}:${at}`; T.mon[k] = all({ ...clone(BANE[b]), eva: { melee: 64576, ranged: 64576, magic: 64576 }, off: [...BANE[b].off, at], atype: at, frost: false, special: true, sp: BANE[b].sp, boss: true, afflict: true, clv: 1000, mlv: 1000, area: null, passive: [], imm: ['stun', 'slow', 'curse'] }); dung(`${r + 1}/${b}/${at}`, [[k, 1 / 3]], [], style) }
  }
  const S = T.skills.indexOf('melvorD:Slayer'), reqs = [[0, S, T.xpt[94]], [2, I('cleared:melvorF:Into_the_Mist'), 1], [2, I('upgrade:Map_To_The_Unhallowed_Wasteland'), 1], [2, I('melvorF:Climbing_Boots'), 1], [2, I('melvorF:Blazing_Lantern'), 1]], loot = ['Shield_Of_Melee_Power', 'Shield_Of_Ranged_Power', 'Shield_Of_Magic_Power', 'Ring_Of_Power'].map(n => [I('melvorF:' + n), 1])
  T.mon[key] = { name: 'Impending Darkness', hp: 1, res: 0, atype: 'melee', loot, lc: 1, bones: null, gp: 0, frost: false, special: false, off: [1, 1, 4000, 'melee'], eva: { melee: 1, ranged: 1, magic: 1 }, clv: 0, mlv: 0, canSlayer: false }
  T.event = { parts, done: I(done), pet: (T.petDung[id] || [-1])[0], loot }; for (const s of Object.keys(T.styles)) { const k = `${key}:${s}`, src = T.acts.find(a => a.kind === 'combat' && a.style === s); T.tiers[k] = [T.acts.length]; T.acts.push({ key: k, id: k, name: 'Impending Darkness', skill: src.skill, kind: 'combat', level: 1, reqs, mon: key, event: 1, style: s, slayer: false }) }
}
module.exports = { event, PASSIVES, ORDER }

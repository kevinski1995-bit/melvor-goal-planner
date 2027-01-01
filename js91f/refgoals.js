'use strict'
/* Reference goals: hard goals with one or several skills at level 99. They are solved with as much computing time as possible; runs/ref keeps the best plan of each.
   Every one starts from a new character. Added to the tables when they are loaded here, so that the other programs do not see them. */
const X99 = 13034431, P = 'melvorD:'
const ONE = { wc: 'Woodcutting', fish: 'Fishing', mine: 'Mining', smith: 'Smithing', cook: 'Cooking', fire: 'Firemaking', fletch: 'Fletching', craft: 'Crafting', rune: 'Runecrafting', herb: 'Herblore', agi: 'Agility', summ: 'Summoning', astro: 'Astrology', thiev: 'Thieving', magic: 'Magic', att: 'Attack', str: 'Strength', def: 'Defence', hp: 'Hitpoints', range: 'Ranged', pray: 'Prayer', slay: 'Slayer' }
const SETS = {
  r_wood: ['wc', 'fire', 'fletch'], r_fishcook: ['fish', 'cook'], r_metal: ['mine', 'smith', 'craft'], r_runes: ['mine', 'rune', 'magic'], r_gather: ['wc', 'fish', 'mine'], r_town: ['thiev', 'agi', 'astro'],
  r_brew: ['herb', 'summ', 'astro'], r_melee: ['att', 'str', 'def'], r_shoot: ['range', 'magic', 'hp'], r_mixed: ['wc', 'mine', 'thiev', 'str'], r_craft: ['smith', 'cook', 'fire', 'fletch', 'craft', 'rune', 'herb'],
  r_combat: ['att', 'str', 'def', 'hp', 'range', 'magic', 'pray', 'slay'], r_peace: ['wc', 'fish', 'mine', 'smith', 'cook', 'fire', 'fletch', 'craft', 'rune', 'herb', 'agi', 'summ', 'astro', 'thiev']
}
/* pairs that share much (supplies, money, fights that train both): with them larger goals can be put together without losing what the skills do for each other */
for (const [a, b] of [['magic', 'hp'], ['range', 'hp'], ['str', 'hp'], ['str', 'slay'], ['hp', 'slay'], ['pray', 'slay'], ['range', 'magic'], ['att', 'str'], ['herb', 'summ'], ['thiev', 'summ'], ['fish', 'summ'], ['herb', 'craft'], ['agi', 'thiev'], ['wc', 'fletch'], ['wc', 'fire'], ['mine', 'smith'], ['mine', 'rune'], ['rune', 'magic'],
  ['att', 'hp'], ['def', 'hp'], ['att', 'def'], ['str', 'def'], ['att', 'slay'], ['def', 'slay'], ['range', 'slay'], ['magic', 'slay'], ['pray', 'hp'], ['pray', 'magic'], ['agi', 'astro'], ['thiev', 'astro'], ['fire', 'fletch'], ['cook', 'str'], ['smith', 'craft']]) SETS[`p_${a}_${b}`] = [a, b]
/* goals that nothing is learned from: only to test the quick planner */
const TEST = { t_two: ['wc', 'mine'], t_three: ['fish', 'fire', 'craft'], t_four: ['smith', 'thiev', 'range', 'herb'], t_five: ['cook', 'agi', 'str', 'rune', 'astro'] }
const level = (T, L) => L >= 99 ? X99 : T.xpt[L - 1] + 1e-6
const make = (T, label, l) => ({ label, xp: l.map(([s, L]) => [T.skills.indexOf(P + ONE[s]), level(T, L)]).sort((a, b) => a[0] - b[0]), items: [], gp: 0, mxp: [], buy: [], lost: [] })
const names = l => l.map(s => ONE[s]).join(', ')
/* "wc99+mine80" = both at once; any goal can be written like this */
const parse = (T, g) => { const l = g.split('+').map(z => /^([a-z]+)(\d+)$/.exec(z)); if (l.some(z => !z || !ONE[z[1]])) return null; return make(T, l.map(z => ONE[z[1]] + ' ' + z[2]).join(', '), l.map(z => [z[1], +z[2]])) }
const add = T => {
  for (const s of Object.keys(ONE)) T.goals[s + '99'] ||= make(T, ONE[s] + ' 99', [[s, 99]])
  for (const [g, l] of [...Object.entries(SETS), ...Object.entries(TEST)]) T.goals[g] ||= make(T, names(l) + ' 99', l.map(s => [s, 99])); return T
}
const goalOf = (T, g) => T.goals[g] || (T.goals[g] = parse(T, g))
module.exports = { ONE, SETS, TEST, add, parse, goalOf, make, X99, single: Object.keys(ONE).map(s => s + '99') }

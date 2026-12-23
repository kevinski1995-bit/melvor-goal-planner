'use strict'
/* settings for the headless game engine (engine/combatsim) that reproduce one fight of a plan: state st, action a, variant c, rate record r of core.fight */
const LV = ['Attack', 'Strength', 'Defence', 'Hitpoints', 'Ranged', 'Magic', 'Prayer', 'Slayer']
function engineCfg(C, st, a, c, r, hours, mods) {
  const T = C.T, lvA = C.levels(st), v = C.vars[c], at = T.styles[a.style].at, sp = at === 'magic' ? v.spl >= 0 ? T.spells[v.spl] : C.spell(st, lvA[T.cs.indexOf(C.MAG)], i => st.items[i] > 1e-9 || C.runesFree) : null, astro = {}, L = {}
  for (const s of T.cs) { const n = T.skills[s].split(':')[1]; if (LV.includes(n)) L[n] = C.level(st.xp[s]) } for (const n of LV) L[n] ??= C.level(st.xp[T.skills.indexOf('melvorD:' + n)] || 0)
  T.boosts.forEach((b, g) => { if (b.kind === 'astro' && st.own[g]) { const [, ns, id, x, q] = b.key.split(':'), k = `${ns}:${id}|${x}`; astro[k] = Math.max(astro[k] || 0, +q) } })
  const obstacles = []; for (let n = 0; T.obst[n]; n++) { const g = T.obst[n].find(g => st.own[g]); if (g === undefined) break; obstacles.push(T.boosts[g].key.slice(4)) }
  return { monster: a.mon, levels: L, passive: r.pas >= 0 ? T.items[r.pas] : null, equip: [...r.worn.filter(i => i !== r.pas).map(i => T.items[i]), ...(v.con >= 0 ? [T.items[T.ccons[v.con].i]] : [])], style: (T.styles[a.style].ns || 'melvorD:') + a.style, spell: sp && sp.id.replace('~', ''), combo: !!sp && sp.id.includes('~'), runes: sp ? [...new Set([...sp.runes, ...v.casts.flatMap(z => z ? z.runes : [])].map(x => T.items[x[0]]))] : [], familiars: v.fam.map(f => T.items[T.cfam[f].i]), marks: v.each > 1 ? 61 : 0, aurora: v.casts[0] && sp ? v.casts[0].id : null, curse: v.casts[1] && sp ? v.casts[1].id : null, food: 'melvorD:Whale', eatmod: true, others: 99,
    purchases: T.boosts.filter((b, g) => b.kind === 'shop' && b.cm.length && st.own[g]).map(b => b.key.slice(5)), prayers: v.pr.map(p => T.prayers[p].id), potion: v.pot >= 0 ? T.items[T.cpots[v.pot].i] : null, obstacles, astro: Object.entries(astro).map(([k, q]) => { const [id, x] = k.split('|'); return [id, x[0], +x.slice(1), q] }), task: r.task, ticks: hours * 72000, mods: mods || [] }
}
module.exports = { engineCfg }

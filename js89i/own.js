'use strict'
/* Consumables that no plan can get: almost all of them come from the town, the others cost more than they bring. For a player who has some they are choices more: for skills as another variant of every action they
   count for, for fights like the scrolls from thieving. They cost nothing, nobody can make more of them, and a block goes on without them once they are used up (perform in planner.js).
   withOwn(T, { 'melvorF:Mastery_Magnet': 120, ... }) has to be called before anything else uses the tables; the pieces themselves belong into the items of the first state. T.mine = their indexes */
const withOwn = (T, have) => {
  if (T.linked || T.mine) throw new Error('the tables are in use already'); T.mine = []
  for (const x of T.extras || []) {
    if (!(have[x.id] > 0)) continue; let i = T.items.indexOf(x.id); if (i < 0) { i = T.items.length; T.items.push(x.id); T.sell.push(x.sell) } T.mine.push(i); const name = '+' + x.id.split(':')[1]
    const more = (l, mods, use) => l.flatMap((c, n) => c.cons.length || use === 2 && !c.pot ? [] : [{ ...c, name: c.name + name, mods: [...c.mods, ...mods], cons: [[i, use]], mine: i, back: n }]), on = new Set()
    for (const [mods, use, acts] of x.on) for (const n of acts) { const a = T.acts[n]; a.combos.push(...more(a.combos, mods, use)); if (a.spare) a.spare.push(...more(a.spare, mods, use)); on.add(a) }
    const rocks = T.acts.filter(a => a.kind === 'mining' && a.combos && !a.rota); if (rocks.some(a => on.has(a))) for (const a of rocks) if (!on.has(a)) a.spare = [...a.spare || [], ...[...a.combos, ...a.spare || []].filter(c => !c.cons.length).map(c => ({ ...c, name: c.name + name }))]      // rocks in turns: without effect on this one
    if (x.agi && T.agipot) { const l = [{ name: '', reqs: [], tabs: [], mods: [], use: [], cons: [] }, ...T.agipot]; T.agipot.push(...more(l, ...x.agi)) }
    if (x.fight) T.ccons.push({ id: x.id.split(':')[1], i, ...x.fight, mine: 1 })
  } return T
}
/* the monster of the game behind one of the tables: those of the mist, of the strongholds and of the event stand there once more with other stats, but every kill counts for the same one */
const real = x => { if (x.startsWith('mist:')) return x.slice(5); if (!/^(sh|dark):/.test(x)) return x; const l = x.split(':'); return /^melvor/.test(l[2]) ? l[2] + ':' + l[3] : 'melvorF:' + l[2] }
/* Kills as something that a goal can ask for: 'kills:<monster>' is a thing that every kill leaves behind, whatever the fight is (alone, as a slayer task, in a dungeon). It takes no place in the bank and cannot be sold. The first state
   holds the kills so far, the goal the number wanted in the end: { items: [[T.items.indexOf('kills:melvorD:Cow'), 100]] }. withKills(T, ['melvorD:Cow', ...]) also has to be called before anything else uses the tables. Gives back
   the monsters that no fight of the tables has. 'melvorD:Golbin@melvorD:Bronze_2H_Sword': only the kills with that piece worn */
const withKills = (T, ids) => {
  if (T.linked || T.reg) throw new Error('the tables are in use already'); const met = new Map(), un = [], all = new Set(T.acts.filter(a => a.kind === 'combat' && a.dung === undefined).map(a => a.mon)); for (const d of Object.values(T.dung)) for (const [m] of d.mons) all.add(m)
  for (const x of all) if (T.mon[x]) { const m = real(x); if (!met.has(m)) met.set(m, []); met.get(m).push(T.mon[x]) }
  for (const id of new Set(ids)) {
    const [mon, piece] = id.split('@'), l = met.get(mon), i = piece ? T.items.indexOf(piece) : -1; if (!l || piece && !T.eq.some(e => e.i === i)) { un.push(id); continue }
    let k = T.items.indexOf('kills:' + id); if (k < 0) { k = T.items.length; T.items.push('kills:' + id); T.sell.push(0) } if (piece) (T.killw ||= {})[k] = i
    for (const m of l) if (!piece) m.kill = k; else if (!(m.killw ||= []).some(z => z[1] === i)) m.killw.push([k, i])
  } return un
}
/* Tasks of the town as something that is bought once: the price are the items that are handed in, it asks for kills and experience, and it brings items (give) and GP (gain). withTasks(T, [{ key: 'task:melvorF:Easy0', asked: 1, cost: [[id, n, how many have to be there]],
   kills: [[monster, n]], xp: [[skill, xp]], give: [[id, n]], gp }]), after withKills and before anything else uses the tables. asked: a goal of the player. A task that no plan can use is left out; T.jobs = the numbers of the others in T.boosts */
const withTasks = (T, l) => {
  if (T.linked || T.reg) throw new Error('the tables are in use already'); T.jobs = []; const at = id => T.items.indexOf(id), un = []
  for (const x of l) {
    const cost = x.cost.map(([i, q]) => [at(i), q]), reqs = [...x.cost.filter(z => z[2] > z[1]).map(z => [2, at(z[0]), z[2]]), ...x.kills.map(([m, q]) => [2, at('kills:' + m), q]), ...x.xp.map(([s, q]) => [0, T.skills.indexOf(s), q])]; if (cost.some(z => z[0] < 0) || reqs.some(z => z[1] < 0)) { un.push(x.key); continue }
    const give = x.give.map(([i, q]) => [at(i), q]).filter(z => z[0] >= 0); if (!x.asked && !give.length && !(x.gp > 0)) continue
    T.jobs.push(T.boosts.length); T.boosts.push({ key: x.key, kind: 'shop', group: '', gp: 0, cost, reqs, anc: [], ok: 1, general: 0, order: 3000 + T.boosts.length, cm: [], give, gain: x.gp || 0, ...(x.asked ? { asked: 1 } : {}) })
  } return un
}
module.exports = { withOwn, withKills, withTasks, real }

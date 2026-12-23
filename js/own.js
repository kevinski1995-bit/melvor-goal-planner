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
module.exports = { withOwn }

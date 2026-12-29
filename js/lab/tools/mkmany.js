// node mkmany.js: goals q_i40, q_i200, q_i1000 (random items of the library) and q_m300 (levels, masteries, items, upgrades mixed) for the test with very many goals
const fs = require('fs'), T = JSON.parse(fs.readFileSync('/home/user/gpd/js/tables.json', 'utf8')), f = '/tmp/m17/ev/goalsq.json', g = JSON.parse(fs.readFileSync(f))
let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, pick = (l, n) => { l = [...l]; const o = []; while (o.length < n && l.length) o.push(l.splice(Math.floor(rnd() * l.length), 1)[0]); return o }
const its = Object.keys(T.goals).filter(k => k.startsWith('item_')), ms = Object.keys(T.goals).filter(k => k.startsWith('mast_')), ow = Object.keys(T.goals).filter(k => k.startsWith('own_'))
const I = k => ({ t: 'item', item: T.items[T.goals[k].items[0][0]], qty: T.goals[k].items[0][1] }), M = k => ({ t: 'mastery', action: T.mids[T.goals[k].mxp[0][0]], level: T.xpt.findIndex(x => x >= T.goals[k].mxp[0][1] - 1) + 1 }), O = k => ({ t: 'own', key: T.boosts[T.goals[k].own[0]].key })
console.log(its.length, ms.length, ow.length, JSON.stringify(I(its[0])), JSON.stringify(M(ms[0])), JSON.stringify(O(ow[0])))
g.q_i40 = pick(its, 40).map(I); g.q_i200 = pick(its, 200).map(I); g.q_i1000 = pick(its, 1000).map(I); g.q_m300 = [...pick(its, 150).map(I), ...pick(ms, 100).map(M), ...pick(ow, 50).map(O)]
fs.writeFileSync(f, JSON.stringify(g)); console.log(g.q_i40.length, g.q_i200.length, g.q_i1000.length, g.q_m300.length)

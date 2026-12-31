'use strict'
/* How long it takes to get one more piece of each item late in the game: with the levels, tools and masteries at the end of the plan for all skills 99. Written into tables.json (T.again, seconds per piece; -1 where the estimate knows no way).
   Planner.stays uses it: loot that no block of a plan uses keeps its place in the bank unless it can be collected again quickly (kko 23.12. 23:58 CET).
   node js/again.js [plan] : the table is made from this plan, runs/plans/all99.json as a rule */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js')
const file = path.join(__dirname, 'tables.json'), T = JSON.parse(fs.readFileSync(file)), d = JSON.parse(fs.readFileSync(process.argv[2] || path.join(__dirname, '../runs/plans/all99.json')))
const C = new Conv(T), P = new Search(T, T.goals[d.goal], 1), p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 60)) throw new Error('the plan does not play: ' + (p.why && p.why.kind))
P.estimate(p.snap[p.genes.length][1]); const digits = x => x > 0 && x < 1e9 ? +x.toPrecision(3) : -1
const raw = JSON.parse(fs.readFileSync(file)), used = i => raw.acts.filter(a => (a.inp || []).some(z => z[0] === i))
/* what lies in the bank from fishing (old boots, rope, shells): nothing asks for one of these, there is only a spell that turns any of them into a gem, and gems come quicker in other ways. They need no place */
const enough = P.demand(), other = new Set([...raw.food, ...raw.bonepts, ...raw.open, ...raw.mat, ...raw.useful || [], ...raw.boosts.flatMap(b => b.cost), ...raw.shop.flatMap(z => z[4])].map(z => z[0]).concat(raw.eq.map(e => e.i), raw.keep, raw.gearitems, raw.spells.flatMap(z => z.runes.map(r => r[0]))))
const junk = raw.items.map((x, i) => i).filter(i => { if (!(enough[i] > 0) || other.has(i)) return false; const l = used(i).filter(a => !a.alch); return l.length > 0 && l.every(a => a.kind === 'altmagic' && raw.acts.filter(b => b.id === a.id || b.name === a.name).some(b => !(b.inp || []).some(z => z[0] === i))) }); console.log('junk:', junk.map(i => raw.items[i]).join(' '))
raw.again = raw.items.map((x, i) => junk.includes(i) ? 0.01 : digits(P.ci[i])); fs.writeFileSync(file, JSON.stringify(raw))      // (a search adds its own things to the tables it is given)
console.log(raw.again.filter(x => x > 0).length, 'of', raw.items.length, 'items can be had again; plan of', (p.T / 3600).toFixed(1), 'h')

'use strict'
/* node js/prices.js: what ammunition, runes and a prayer point are worth in seconds, written into tables.json (T.price), and for the gear of the skills everything else as well (all, gp = seconds for a GP). Only the choice of equipment uses it (arms.js, planner.js fit): which of the pieces that are there is worn
   must not hang on estimates that change with the search, so there is one price for all: the geometric mean of what a player with level 99 everywhere pays without and with all upgrades. */
const fs = require('fs'), zlib = require('zlib'), path = require('path')
const prices = T => {
  const { Search } = require('./search.js'); delete T.price; const P = new Search(T, T.goals.att30, 1), of = rich => {
    const st = P.root(); for (let s = 0; s < T.skills.length; s++) st.xp[s] = P.X(99); if (rich) { T.boosts.forEach((b, i) => { if (b.kind !== 'agility') st.own[i] = 1 }); for (const e of T.eq) st.items[e.i] = 1; T.items.forEach((n, i) => { if (/^(cleared|upgrade):/.test(n)) st.items[i] = 1 }); st.mxp.fill(P.X(99)); st.pool.fill(1e9); st.marks.fill(200) }
    st.cm = undefined; st.ok = 0; P.estimate(st); return [[...P.ci], P.cb, P.cg]
  }
  const [a, pa, ga] = of(false), [b, pb, gb] = of(true), l = new Set([...T.eq.filter(e => e.slot === 'Quiver' || e.thrown).map(e => e.i), ...T.spells.flatMap(s => s.runes.map(r => r[0]))]), sig = x => +x.toPrecision(3)
  T.price = { items: [...l].sort((x, y) => x - y).map(i => [i, sig(Math.sqrt(Math.min(a[i], 1e4 * b[i]) * b[i]))]).filter(z => z[1] < 1e6), pp: sig(Math.sqrt(pa * pb)), gp: sig(Math.sqrt(ga * gb)), all: a.map((x, i) => [i, Math.sqrt(Math.min(x, 1e4 * b[i]) * b[i])]).filter(z => z[1] < 1e6).map(z => [z[0], sig(z[1])]) }; return T.price
}
module.exports = { prices }
if (require.main === module) { const f = path.join(__dirname, 'tables.json'), text = fs.readFileSync(f), z = prices(JSON.parse(text)), s = JSON.stringify({ ...JSON.parse(text), price: z }); fs.writeFileSync(f, s); fs.writeFileSync(f + '.gz', zlib.gzipSync(s, { level: 9 })); console.log(z.items.length, 'prices, a prayer point', z.pp) }

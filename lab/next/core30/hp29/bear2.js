// the eight Bear recipes with and without plots
const J = process.argv[2], D = process.argv[3], fs = require('fs'), T = JSON.parse(fs.readFileSync(D + 'tables.json')), { link, Core } = require(J + 'core.js'), { Search } = require(J + 'search.js')
const st = JSON.parse(fs.readFileSync('/tmp/m17/ev/real29b_farm2.json')).state
for (const farm of [null, st.farm]) { T.farm = farm; const C = new Core(T, [{ t: 'level', skill: 'melvorD:Summoning', level: 99 }]); console.log(farm ? 'plots' : 'no plots'); for (const a of T.acts) if (/:(Bear|Alchemists_Bag)/.test(a.key)) console.log('  ' + a.key, a.inp.map(z => T.items[z[0]].split(':')[1] + ' ' + (+z[1]).toFixed(2)).join(', ')) }

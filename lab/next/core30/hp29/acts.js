// acts.js <dist/> <regex>: the actions whose key fits, with level, requirements, output (from tables.json)
const fs = require('fs'), T = JSON.parse(fs.readFileSync(process.argv[2] + 'tables.json')), re = new RegExp(process.argv[3]); const A = Array.isArray(T.acts) ? T.acts : Object.values(T.acts); let n = 0
const nm = r => r[0] === 2 ? 'item ' + T.items[r[1]] + ' x' + r[2] : r[0] === 0 ? T.skills[r[1]] + ' xp ' + r[2] : JSON.stringify(r)
for (const a of A) { const k = a.key || a[0]; if (!re.test(k)) continue; if (++n > 40) break; console.log(k, '|', (a.reqs || a.req || []).map(nm).join(', '), '|', Object.keys(a).join(',').slice(0, 120)) }
console.log(n)

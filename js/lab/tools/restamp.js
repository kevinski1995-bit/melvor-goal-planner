'use strict'
/* restamp.js <js/> <folder[,folder ..]> <goal names ..>: writes the time a stored plan really takes with this core into it (only when it plays and differs by less than 0.5 %) */
const fs = require('fs'), path = require('path'), J = process.argv[2], { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), D = process.argv[3].split(','), T = JSON.parse(fs.readFileSync(J + 'tables.json', 'utf8')), C = new Conv(T)
for (const g of process.argv.slice(4)) {
  const d = JSON.parse(fs.readFileSync(path.join(D[0], g + '.json'))), P = new Search(T, T.goals[g], 1), q = P.plan(d.genes.map(x => C.from(x))); let a = NaN; try { a = P.simulate(q) } catch (e) { console.log(g, 'does not play', e.kind, e.k); continue }
  const f = Math.abs(a / d.seconds - 1); if (f < 1e-9) { console.log(g, 'same'); continue } if (!(f < 5e-3)) { console.log(g, 'too far', d.seconds, a); continue }
  for (const x of D) { const p = path.join(x, g + '.json'); if (!fs.existsSync(p)) continue; const s = fs.readFileSync(p, 'utf8'), b = `"seconds":${d.seconds}`; if (s.split(b).length !== 2) { console.log(p, 'seconds not found once', s.split(b).length - 1); continue } fs.writeFileSync(p + '.new', s.replace(b, `"seconds":${a}`)); fs.renameSync(p + '.new', p) }
  console.log(g, d.seconds, '->', a, `${(1e2 * (a / d.seconds - 1)).toFixed(4)} %`)
}

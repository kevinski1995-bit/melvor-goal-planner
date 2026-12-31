'use strict'
/* node avow77.js <js/> <plans> <plans out> <part/parts>: stored plans with steps that end at experience nobody needs (beyond 99): those ends say what the step is there for, or its time (P.avow of js86X, Denkfehler 80). Writes only the plans that change */
const [, , J, A, O, part] = process.argv, fs = require('fs'), H = 3600, { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), C = new Conv(T), [i0, n0] = part.split('/').map(Number)
fs.mkdirSync(O, { recursive: true }); const L = fs.readdirSync(A).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(g => T.goals[g] && /\["xp", ?"[^"]+", ?[0-9]{8,}/.test(fs.readFileSync(A + '/' + g + '.json', 'utf8'))); let all = 0, left = 0, n1 = 0
for (let n = i0; n < L.length; n += n0) {
  const g = L[n]; if (fs.existsSync(O + '/' + g + '.json')) continue; const d = JSON.parse(fs.readFileSync(A + '/' + g + '.json')), P = new Search(T, T.goals[g], 1); if (d.loot !== undefined) P.loot = d.loot ?? Infinity
  const p = P.plan(d.genes.map(x => C.from(x))); try { P.simulate(p) } catch (e) { console.log(g, 'does not play', e.kind, e.k); continue } const vain = p => p.genes.filter((x, k) => x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'xp' && P.crested(x.u[1], p.snap[k][1].xp[x.u[1]])).length, a = vain(p); if (!a) continue
  P.estimate(); P.look(p); const q = P.avow(p, 1, 40), b = vain(q), r = P.plan(q.genes.map(x => C.from(JSON.parse(JSON.stringify(C.to(x)))))); let t; try { t = P.simulate(r) } catch (e) { console.log(g, 'changed plan does not play', e.kind, e.k); continue }
  all += a; left += b; n1++; if (Math.abs(t - p.T) > 6 || b) console.log(g, (p.T / H).toFixed(3), '->', (t / H).toFixed(3), a, '->', b); const { way, events, ...e } = d; fs.writeFileSync(O + '/' + g + '.json', JSON.stringify({ ...e, genes: q.genes.map(x => C.to(x)), seconds: t }))
}
console.log(n1, 'plans,', all, 'ends,', left, 'left')

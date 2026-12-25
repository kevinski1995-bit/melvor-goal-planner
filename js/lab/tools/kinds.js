// kinds.js <js dir/> <plan>: what fills the bank at the last purchase of slots of a stored plan
const J = process.argv[2], n = process.argv[3], fs = require('fs')
const { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = require('/home/user/gpd/js/tables.json')
const d = JSON.parse(fs.readFileSync((process.env.PLANS || '/home/user/gpn/runs/plans/') + n + '.json')); const G = T.goals[n]
const C = new Conv(T), P = new Search(T, G, 1); P.loot = G.loot ?? 1800
let p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 60)) throw P.why; const N = p.genes.length
let k = N - 1; while (k >= 0 && p.genes[k].k !== 'slots') k--; const L = p.snap.length - 1, last = p.snap[L][1]
// next block with least free places after k
let low = 1e9, at = k; for (let j = k + 1; j <= N; j++) { const s = p.snap[j][1], f = P.slots(s) - P.filled(s); if (f < low) { low = f; at = j } }
const s = p.snap[at][1]; console.log(n, (p.T / 3600).toFixed(1), 'last purchase at', (p.snap[k][0] / 3600).toFixed(1), 'h; fullest at', (p.snap[at][0] / 3600).toFixed(1), 'h: slots', P.slots(s), 'filled', P.filled(s), 'free', low)
const used = new Set(); for (let j = at; j < N; j++) { const a = p.snap[j][1], b = p.snap[j + 1][1]; for (let i = 0; i < P.nI; i++) if (b.items[i] < a.items[i] - 1e-9) used.add(i); for (const i of p.uses[j] || []) used.add(i) }
const cls = { gearLater: [], gearIdle: [], laterUse: [], neverUsed: [] }; for (let i = 0; i < P.nI; i++) { if (!(s.items[i] >= 1 - 1e-9)) continue; const nm = T.items[i].replace(/melvor[A-Z]:/, ''); if (/:/.test(nm) && !/^melvor/.test(T.items[i])) continue; const gear = P.place[i] >= 0 && !P.stack[i]; (gear ? used.has(i) ? cls.gearLater : cls.gearIdle : used.has(i) ? cls.laterUse : cls.neverUsed).push([nm, s.items[i], T.again?.[i]]) }
for (const c of Object.keys(cls)) console.log(c, cls[c].length, cls[c].slice(0, +(process.argv[4] || 40)).map(z => z[0] + (z[2] !== undefined ? '(' + (z[1] * (z[2] || 0) / 3600).toFixed(1) + ')' : '')).join(' '))

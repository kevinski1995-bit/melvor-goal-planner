// node unused1.js <js/> <folder>: which variants (tablets, potions, gloves), boosts, actions no stored plan uses, from the genes alone
const [, , J, D] = process.argv, fs = require('fs'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), H = 3600
const V = new Map, B = new Map, A = new Map, add = (m, k, f) => { const z = m.get(k) || m.set(k, new Set).get(k); z.add(f) }
for (const f of fs.readdirSync(D)) { if (!f.endsWith('.json')) continue; const d = JSON.parse(fs.readFileSync(D + '/' + f)), g = f.slice(0, -5); for (const x of d.genes) { if (x[0] === 'do') { add(A, x[1], g); for (const w of String(x[2] || '').split('+').slice(1)) add(V, w, g); if (!x[2] || x[2] === '') add(V, '(plain)', g) } else if (x[0] === 'buy') add(B, x[1], g) } }
const all = new Map; for (const k in T.acts) for (const c of T.acts[k].combos || []) for (const w of String(c.name || '').split('+').slice(1)) all.set(w, (all.get(w) || 0) + 1)
console.log('variants in the tables', all.size, 'used', [...all.keys()].filter(w => V.has(w)).length); console.log('never:', [...all.keys()].filter(w => !V.has(w)).join(' '))
console.log('rare:', [...all.keys()].filter(w => V.has(w) && V.get(w).size < 4).map(w => w + ' ' + [...V.get(w)].slice(0, 2)).join('; '))
const keys = T.boosts.map(b => b.key || b.id), un = keys.filter(k => !B.has(k)); console.log('boosts', keys.length, 'never bought', un.length); console.log(un.map(k => String(k).replace(/melvor\w:/g, '')).join(' '))
console.log('actions', Object.keys(T.acts).length, 'used', A.size)
fs.writeFileSync('/tmp/m17/unused1.json', JSON.stringify({ V: [...V].map(([k, s]) => [k, s.size]), B: [...B].map(([k, s]) => [k, s.size]), A: [...A].map(([k, s]) => [k, s.size]) }))

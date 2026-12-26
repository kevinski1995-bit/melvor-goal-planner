const [, , F, N, ...W] = process.argv, L = require('/tmp/m17/gamelib.js'), D = L.dump(F, +N || 0), s = D.state
for (const w of W) { const k = Object.keys(s.items).filter(k => k.includes(w)); for (const i of k) console.log(i, 'items', s.items[i], 'loot', (s.loot || {})[i], 'gath', (s.gath || {})[i], 'old', (s.old || {})[i], 'locked', JSON.stringify((s.locked || {})[i])) }
console.log(Object.keys(s).join(), 'gath', JSON.stringify(s.gath).slice(0, 300))

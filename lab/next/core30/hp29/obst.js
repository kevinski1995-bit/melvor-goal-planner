const T = JSON.parse(require('fs').readFileSync('/tmp/m17/dist_741/tables.json', 'utf8'))
console.log(Object.keys(T).filter(k => /obst|agi|course/i.test(k)).join(' '))
const B = T.boosts
console.log(typeof T.obst, Array.isArray(T.obst) ? T.obst.length : Object.keys(T.obst || {}).length)
for (const [n, l] of Object.entries(T.obst)) if (+n >= 5) for (const g of l) { const b = B[g]; console.log(n, g, b.key, 'keys', Object.keys(b).join(','), 'gp', b.gp, 'reqs', JSON.stringify(b.reqs), 'cost', JSON.stringify(b.cost)) }

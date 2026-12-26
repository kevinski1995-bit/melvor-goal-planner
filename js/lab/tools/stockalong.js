/* node stockalong.js <js/> <file {plan:{genes}, state, goals, pools}> <item name>: the stock of the item after every gene */
const fs = require('fs'), L = require('/tmp/m17/gamelib.js'), [, , J, F, NM] = process.argv, d = JSON.parse(fs.readFileSync(F)), G = L.load(J, d), T = G.T, i = T.items.findIndex(x => x.split(':').pop() === NM), genes = d.genes || d.plan.genes, [ok, p] = G.plan(genes, 0), H = 3600
console.log(ok, (p.T / H).toFixed(2), 'item', i, 'goal amount', (G.goal.items || []).map(z => T.items[z[0]] + ' ' + z[1]).join(', ')); let was = -1
p.snap.forEach((s, k) => { const v = s[1].items[i]; if (v !== was) console.log(k, (s[0] / H).toFixed(2), v, k ? G.sh(G.C.to(p.genes[k - 1])).slice(0, 120) : 'start'); was = v })

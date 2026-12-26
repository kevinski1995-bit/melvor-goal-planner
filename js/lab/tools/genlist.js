/* node genlist.js <js/> <DUMP file> <n> [from] [to]: the genes of the running plan and the state it is planned anew from */
const [, , J, F, N, A, B] = process.argv, L = require('/tmp/m17/gamelib.js'), D = L.dump(F, +N || 0), G = L.load(J, D), Q = G.Q, st = Q.start_ || G.st, T = G.T
console.log('was', (D.was / 3600).toFixed(2), 'loot', D.state.loot, 'GP', (st.gp | 0), 'Slayer coins', st.items[880] | 0, 'genes', D.genes.length, 'food', T.food.filter(([i]) => st.items[i] >= 1).map(([i, h]) => T.items[i].split(':')[1] + ' ' + Math.floor(st.items[i]) + '*' + h).join(', ').slice(0, 300))
D.genes.slice(+A || 0, +B || 25).forEach((g, k) => console.log((+A || 0) + k, G.sh(g).slice(0, 150)))

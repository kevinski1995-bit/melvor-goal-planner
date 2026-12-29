/* node srcof.js <js/> <DUMP file> <n> <item>: the ways to get an item in the state of a dump */
const [, , J, F, N, I] = process.argv, L = require('/tmp/m17/gamelib.js'), D = L.dump(F, +N || 0), G = L.load(J, D), Q = G.Q, T = G.T, st = Q.start_ || G.st, i = T.items.findIndex(x => x === I || x.split(':')[1] === I); Q.estimate()
console.log(I, i, 'per piece', Q.unit(i).toFixed(2), 's'); for (const r of Q.src(st, 'item', i).sort((a, b) => a[1] - b[1]).slice(0, 12)) console.log(r[0].key, r[1].toFixed(2) + ' s', JSON.stringify(r[2]).slice(0, 80), 'variant', r[3])
const x = Q.xpr ? 0 : 0; console.log('fishing mastery', JSON.stringify(Object.entries(D.state.mxp || {}).filter(([k]) => /Raw_/.test(k)).map(([k, v]) => [k.split(':')[1], Math.round(v)])))

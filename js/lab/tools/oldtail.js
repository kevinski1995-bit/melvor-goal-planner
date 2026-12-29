const [, , J, F, N, A] = process.argv, L = require('/tmp/m17/gamelib.js'), D = L.dump(F, +N || 0), G = L.load(J, D)
D.genes.slice(+A).forEach((g, k) => console.log(k + +A, (D.dts[k + +A] / 3600).toFixed(2), G.sh(g.slice(0, 5)), g[8] ? 'note ' + (g[8][3] / 3600).toFixed(2) + ' h xp ' + Math.round(g[8][1]) + ' -> ' + Math.round(g[8][2]) : '', g[7] ? JSON.stringify(g[7]) : ''))

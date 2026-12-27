// node staleat.js <js> <mid state .json> <goal> [n]: what stale changes in the plan of a running game, and whether the repair works with and without
const src = require('fs').readFileSync('/tmp/m17/defer1.js', 'utf8'); const cut = src.indexOf('const s0 = JSON.parse'); if (cut < 0) throw 'no'
new Function('require', 'process', src.slice(0, cut) + `
const m = JSON.parse(fs.readFileSync(process.argv[3])), G = T.goals[process.argv[4] || 'all99'], N = +process.argv[5] || 10; delete G.loot; T.step = 30
const mk = () => { const P = new Search(T, G, 1, root(new Core(T, G), m.state)); P.occ = m.state.occ || 0; P.loot = m.loot || 1800; P.tags = {}; return P }
const nm = x => x.k === 'do' ? x.a.split(':')[1] + ' ' + x.u[0] + ' ' + (typeof x.u[1] === 'number' && x.u.length > 2 ? x.u.slice(2).map(z => typeof z === 'number' ? Math.round(z * 100) / 100 : z).join(',') : x.u[1]) : x.k + ' ' + (x.k === 'buy' ? T.boosts[x.g].key.split(':').slice(1).join(':') : JSON.stringify({ ...x, k: undefined }))
const P = mk(), g = m.genes.map(x => C.from(x)).flat(), s = P.stale(g, P.start_, false); console.log('gp', m.state.gp, 'bank', m.state.bank, 'own rods', m.state.own.filter(x => /Rod/.test(x)).join(' '), 'genes', g.length, s.length)
console.log('before', g.slice(0, N).map(nm).join(' | ')); console.log('after ', s.slice(0, N).map(nm).join(' | '))
for (const [n, l] of [['with', s], ['without', g]]) { const Q = mk(); Q.temp = 16; const p = Q.plan(l.map(x => ({ ...x }))), t = Date.now(); Q.fresh_ = true; const ok = Q.repair(p, Infinity, 0, 1500, Q.firstly()); console.log(n, ok, (p.T / 3600).toFixed(1), JSON.stringify(p.why || null).slice(0, 160), 'was', (m.was / 3600).toFixed(1), ((Date.now() - t) / 1000).toFixed(1) + ' s', p.genes.slice(0, N).map(nm).join(' | ')) }`)(require, process)

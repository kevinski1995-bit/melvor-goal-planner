'use strict'
/* node lngr.js <js/> <plans of the last version> <goal> <secs> [seed]: a plan of the collection of the last version under the rules of this core: where it breaks, what mending costs, and what excess, vend and forgo bring back */
const [, , J, D, g, secs, seed] = process.argv, fs = require('fs'), { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), H = 3600; T.loot = T.stock = 1800
const C = new Conv(T), d = JSON.parse(fs.readFileSync(D + '/' + g + '.json')), G = T.goals[d.goal], P = new Search(T, G, +(seed || 1)); P.loot = d.loot ?? G.loot ?? 1800; P.estimate()
const nm = x => JSON.stringify(C.to(x)).slice(0, 110), hrs = t => (t / H).toFixed(2)
let genes = d.genes.map(x => C.from(x)); console.log(g, hrs(d.seconds), genes.length, 'genes')
let p = P.plan(genes), n = 0; const T0 = Date.now()
const q = P.clone ? P.plan(genes.map(x => ({ ...x }))) : p; const ok = P.repair(q, d.seconds * 1.0001, 0, 1); console.log('first trouble', JSON.stringify(q.why || P.why).slice(0, 200), 'gene', (q.why || P.why || {}).k, q.genes[(q.why || P.why || {}).k] ? nm(q.genes[(q.why || P.why).k]) : '')
if (!P.repair(p, Infinity, 0, 6000)) { console.log('no', JSON.stringify(p.why || P.why).slice(0, 200)); process.exit() }
console.log('mended', hrs(p.T), p.genes.length, 'after', (Date.now() - T0) / 1000)
const old = new Map(); for (const x of genes) { const k = nm(x); old.set(k, (old.get(k) || 0) + 1) } let add = []; p.genes.forEach((x, k) => { const s = nm(x), c = old.get(s) || 0; if (c > 0) old.set(s, c - 1); else add.push([(p.snap[k + 1][0] - p.snap[k][0]) / H, (p.snap[k][0] / H).toFixed(1), s]) }); add.sort((a, b) => b[0] - a[0]); console.log('new blocks', add.length, 'hours', add.reduce((s, x) => s + x[0], 0).toFixed(1)); for (const x of add.slice(0, 25)) console.log('  ', x[0].toFixed(2), '@' + x[1], x[2])
const gone = [...old].filter(x => x[1] > 0); console.log('gone', gone.length, gone.slice(0, 12).map(x => x[1] + 'x ' + x[0].slice(0, 70)).join(' ; ').slice(0, 900))
let t = Date.now(); const step = (n, f) => { const a = p.T, t0 = Date.now(); let q = null; try { q = f(p) } catch (e) { console.log(n, 'error', e.message) } if (q && q.T < p.T - 1) p = q; console.log(n, hrs(a), '->', q ? hrs(q.T) : '-', ((Date.now() - t0) / 1000).toFixed(1) + ' s') }
const S = +secs; for (let k = 0; k < 2; k++) { step('excess', p => P.excess(p, S)); step('vend', p => P.vend(p, S)); step('forgo', p => P.forgo(p, S, () => {}).p) } fs.writeFileSync('/tmp/lngr_' + g + '.json', JSON.stringify({ goal: d.goal, seconds: p.T, genes: p.genes.map(x => C.to(x)) }))

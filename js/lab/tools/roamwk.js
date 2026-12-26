// roamwk.js <js/> <log> <n-th dump>: the rest of a running plan step by step as the worker makes it fit (P.stale, loan, repair, clean), with what each step changes
const src_ = require('fs').readFileSync(__dirname + '/roamfix.js', 'utf8'), i_ = src_.indexOf("let B = null; try { const c = P.loan(first.slice())")
module.exports = 0; const code = src_.slice(0, i_) + `
const list = () => d.genes.map(x => x[8] || x[9] ? { ...C.from(x), note: x[8], rank: x[9] } : C.from(x)); P.slims = true; P.sure = new WeakSet(first.filter(g => g.k === 'slots'))
const T0 = (p) => (p.T / H).toFixed(2) + ' h, score ' + (P.score(p) / H).toFixed(2) + ', ' + p.genes.length + ' blocks'
const diff = (a, b) => { const A = new Set(a), B = new Set(b); return 'gone ' + a.filter(g => !B.has(g)).slice(0, 6).map(nm).join(' ').slice(0, 500) + ' | new ' + b.filter(g => !A.has(g)).slice(0, 6).map(nm).join(' ').slice(0, 500) }
console.log('expected', ((d.seconds || 0) / H).toFixed(2), 'was', ((d.was || 0) / H).toFixed(2), 'loot', P.loot, 'dump loot', d.limit, 'state loot', Object.keys(d.state.loot || {}).length, 'old', Object.keys(d.state.old || {}).length)
if (d.limit) P.loot = d.limit
{ const p = P.plan(first.slice()); P.slims = false; const ok = P.repair(p, Infinity, 0, 0); console.log('as it is', ok ? T0(p) : 'does not play: ' + (p.why && p.why.kind) + ' ' + (p.why && (T.items[p.why.what] || p.why.what)) + ' ' + (p.why && p.why.amt)); P.slims = true }
const s = P.stale(first.slice(), P.start_, false); console.log('stale:', first.length, '->', s.length, diff(first, s))
P.fresh_ = true; P.temp = 16; const c = P.loan(s); console.log('loan', c && c.from ? T0(c.from) + ', loans ' + c.from.genes.filter(g => g.k === 'loan').length : c)
if (c) { for (const sl of [false, true]) { const x = P.loan(s); P.slims = sl; const ok = P.repair(x, Infinity, 0, 2500); console.log('repair, slims ' + sl, ok ? T0(x) + ' ' + diff(s, x.genes) : 'fails'); if (ok && sl) { const q = P.plan(P.clean(x)), k = P.repair(q, Infinity, 0, 50); console.log('clean', k ? T0(q) : 'fails') } } }
P.fresh_ = false; P.temp = 4
`
new Function('require', '__dirname', 'process', code)(require, __dirname, process)

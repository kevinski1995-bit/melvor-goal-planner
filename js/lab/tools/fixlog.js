// roamwk.js <js/> <log> <n-th dump>: the rest of a running plan step by step as the worker makes it fit (P.stale, loan, repair, clean), with what each step changes
const src_ = require('fs').readFileSync(__dirname + '/roamfix.js', 'utf8'), i_ = src_.indexOf("let B = null; try { const c = P.loan(first.slice())")
module.exports = 0; const code = src_.slice(0, i_) + `
const list = () => d.genes.map(x => x[8] || x[9] ? { ...C.from(x), note: x[8], rank: x[9] } : C.from(x)); P.slims = true; P.sure = new WeakSet(first.filter(g => g.k === 'slots'))
const T0 = (p) => (p.T / H).toFixed(2) + ' h, score ' + (P.score(p) / H).toFixed(2) + ', ' + p.genes.length + ' blocks'
const diff = (a, b) => { const A = new Set(a), B = new Set(b); return 'gone ' + a.filter(g => !B.has(g)).slice(0, 6).map(nm).join(' ').slice(0, 500) + ' | new ' + b.filter(g => !A.has(g)).slice(0, 6).map(nm).join(' ').slice(0, 500) }
console.log('expected', ((d.seconds || 0) / H).toFixed(2), 'was', ((d.was || 0) / H).toFixed(2), 'loot', P.loot, 'dump loot', d.limit, 'state loot', Object.keys(d.state.loot || {}).length, 'old', Object.keys(d.state.old || {}).length)
if (d.limit) P.loot = d.limit
{ const p = P.plan(first.slice()); P.slims = false; const ok = P.repair(p, Infinity, 0, 0); console.log('as it is', ok ? T0(p) : 'does not play: ' + (p.why && p.why.kind) + ' ' + (p.why && (T.items[p.why.what] || p.why.what)) + ' ' + (p.why && p.why.amt)); P.slims = true }

/* every lack and what the repair does about it (env WAY = lent | now | greedy | time) */
const WAY = process.env.WAY || 'lent', from_ = +(process.env.FROM || 0), fx = P.fix; let nth = 0; P.fix = function (pl, z) { const b = pl.genes.slice(), t = (pl.snap[Math.min(z.k, pl.snap.length - 1)] || [0])[0], what = z.kind === 'item' ? T.items[z.what] : z.kind === 'xp' ? T.skills[z.what] : z.kind === 'mxp' ? T.mids[z.what] : z.kind === 'boost' ? T.boosts[z.what].key : z.what, kk = z.k, am = z.amt, raw = z.raw; const r = fx.call(this, pl, z); nth++
  if (nth >= from_ && nth < from_ + +(process.env.N || 40)) { const A = new Set(b), B2 = new Set(pl.genes); console.log(nth + ' ' + (t / H).toFixed(2) + ' h, block ' + kk + ' ' + (b[kk] ? nm(b[kk]).slice(0, 90) : 'end') + ' lacks ' + z.kind + ' ' + what + ' ' + (raw === undefined ? '' : (+raw).toFixed(1) + ' -> ') + (am === undefined ? '' : (+am).toFixed(1)) + ' => ' + r + ' | gone ' + b.filter(g => !B2.has(g)).slice(0, 4).map(g => nm(g).slice(0, 110)).join(' ') + ' | new ' + pl.genes.filter(g => !A.has(g)).slice(0, 4).map(g => nm(g).slice(0, 130)).join(' ')) } return r }
const s = P.stale(first.slice(), P.start_, false); let x; if (WAY === 'lent') { P.fresh_ = true; P.temp = 16; x = P.loan(s) } else { P.fresh_ = WAY === 'time'; P.temp = WAY === 'now' ? 4 : 16; x = P.plan(s) } nth = 0; const ok = P.repair(x, Infinity, 0, 2500); console.log(WAY, ok ? T0(x) : 'fails', 'fixes', nth)
P.fresh_ = false; P.temp = 4
`
new Function('require', '__dirname', 'process', code)(require, __dirname, process)

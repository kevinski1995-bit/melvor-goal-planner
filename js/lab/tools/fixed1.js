// node idle1.js <js> <plan result .json> <raw state .json> <goal> [secs]: what a plan gathers and never uses, and what P.excess makes of it
const fs = require('fs'), [, , JS, fp, fs0, goal, secs] = process.argv, src = fs.readFileSync('/tmp/m17/mid14.js', 'utf8'), { Search } = require(JS + '/search.js'), { Core } = require(JS + '/core.js'), { Conv } = require(JS + '/convert.js'), T = JSON.parse(fs.readFileSync('/home/user/gpd/js/tables.json')); T.loot = T.stock = 1800; if (process.env.POOLS) T.pools = T.skills.map(() => +process.env.POOLS);
const C = new Conv(T), map = l => new Map(l.map((x, n) => [x, n])), ix = { item: map(T.items), skill: map(T.skills), mast: map(T.mids), mark: map(T.marks), boost: map(T.boosts.map(b => b.key)) }
const root = eval('(' + src.slice(src.indexOf('const root = ') + 13, src.indexOf('\nconst s0')).trim() + ')'), G = T.goals[goal || 'all99']; delete G.loot; const h = x => (x / 3600).toFixed(2)
const D = JSON.parse(fs.readFileSync(fp)), S = JSON.parse(fs.readFileSync(fs0)), P = new Search(T, G, 1, root(new Core(T, G), S)); P.occ = S.occ; P.loot = D.loot; let p = P.plan(D.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 0)) { console.log('does not play', JSON.stringify({ ...p.why, list: undefined }).slice(0, 200)); P.estimate(); P.fresh_ = true; if (!P.repair(p, Infinity, 0, 2500, P.firstly())) throw 'no'; P.fresh_ = false }
console.log('plays', h(p.T), 'expected', h(D.seconds), p.genes.length)
function fixed(P, pl, top) {
  let n = 0, kinds = {}; const genes = pl.genes.map((g, k) => {
    if (g.k !== 'do' || g.u[0] !== 'sec' || g.pin || pl.snap[k][0] > top || !(pl.snap[k + 1][0] - pl.snap[k][0] > 1)) return g; const a = pl.snap[k][1], b = pl.snap[k + 1][1], [, own, , kind, what] = g.u
    if (own === 1) { const x = P.funds(b); if (x > P.funds(a) + 1) { n++; kinds.gp = (kinds.gp || 0) + 1; return { ...g, u: ["gp", 0, x + 1e-3] } } return g }
    const t = kind || 'xp', w = kind ? what : P.act(g.a).skill, l = { xp: 'xp', mxp: 'mxp', have: 'items', marks: 'marks' }[t]; if (l && b[l][w] > a[l][w] + 1e-3) { n++; const id = (kind || 'plain') + (g.a === 'AGI' ? ' AGI' : P.act(g.a).kind === 'combat' ? ' fight' : ''); kinds[id] = (kinds[id] || 0) + 1; return { ...g, u: [t, w, b[l][w] * (1 + 1e-9) + 1e-6] } } kinds['left ' + g.a] = 1; return g
  }); return { ...pl, genes, n, kinds }
}
for (const top of [172800, 1e12]) { const w = fixed(P, p, top), q = P.plan(w.genes); try { P.simulate(q); console.log('fixed', w.n, JSON.stringify(w.kinds).slice(0, 300), 'plays', h(q.T), ((q.T - p.T)).toFixed(1), 's') } catch (e) { console.log('fails', e.kind, e.k, (p.snap[e.k][0] / 3600).toFixed(1), w.n, JSON.stringify(w.kinds).slice(0, 300)) } }

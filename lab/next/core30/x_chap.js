'use strict'
/* a goal with a stored plan of its own is taken out of plan p (G=fill:4 | xp:12), the plan for the rest is made lean, and the goal is planned from there with the stored plan (SEED=pool_Firemaking_95); how long is all of it together? */
const fs = require('fs')
module.exports = ({ P, p, out, nm, H, I }) => { const T = P.T, C = I.C()
  const [kind, s0] = (process.env.G || 'fill:4').split(':'), s = +s0, G = P.goal, t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(1); P.leash = 0
  const less = { ...G, label: 'less', [kind]: G[kind].filter(z => z[0] !== s) }, only = { ...G, xp: [], items: [], mxp: [], fill: [], own: [], buy: [], gp: 0, label: 'only', [kind]: G[kind].filter(z => z[0] === s) }
  const make = (g, st) => { const Q = new P.constructor(T, g, 5, st); Q.brim.set(P.brim); Q.t0 = P.t0; Q.enough = P.enough; Q.keep = P.keep.slice(); Q.loot = P.loot; Q.cushion = P.cushion; Q.occ = P.occ; Q.slims = false; Q.estimate(); return Q }
  out('plan', (p.T / H).toFixed(2), 'h', p.genes.length); const Q = make(less, P.start_); let a = Q.plan(p.genes.filter(x => !(x.k === 'do' && x.a !== 'AGI' && P.act(x.a).skill === s && P.act(x.a).kind !== 'combat' && kind === 'fill')).map(x => ({ ...x })))
  if (!Q.repair(a, Infinity, 0, 300)) return out('less fails', a.why); out('without it', (a.T / H).toFixed(2), secs()); a = Q.excess(a, 1); out('excess', (a.T / H).toFixed(2), secs()); a = Q.forgo(a, +(process.env.F || 3)).p; out('forgo', (a.T / H).toFixed(2), a.genes.length, secs())
  const st = P.copy(a.snap[a.genes.length][1]), W = make(only, st), l = (process.env.SEED || 'pool_Firemaking_95').split(',').map(n => JSON.parse(fs.readFileSync('/tmp/m17/pl62/' + n + '.json')).genes.map(x => C.from(x)))
  for (const L of [l, []]) { W.due = Date.now() + 15000; const w = W.launch(+(process.env.L || 5), 400, L.map(x => x.slice())); out(L.length ? 'with the stored plan' : 'without', w ? (w.T / H).toFixed(2) + ' h ' + w.genes.length : 'none', secs()); if (!w) continue
    for (const x of w.genes.slice(-12)) out('      ', JSON.stringify(C.to(x)).slice(0, 150)); const q = P.plan([...a.genes.map(x => ({ ...x })), ...w.genes.map(x => ({ ...x }))]); if (!P.repair(q, Infinity, 0, 300)) { out('together: no', q.why); continue } out('together', (q.T / H).toFixed(2), 'h, was', (p.T / H).toFixed(2), secs()) }
}

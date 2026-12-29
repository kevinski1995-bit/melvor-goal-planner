'use strict'
/* the pool goal alone from the end of plan p without it: launch with the stored plan, then strive for SECS; the blocks of the result with times */
const fs = require('fs')
module.exports = ({ P, p, out, nm, H, I }) => { const T = P.T, C = I.C(); P.leash = 0
  const [kind, s0] = (process.env.G || 'fill:4').split(':'), s = +s0, G = P.goal, t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(1), only = { ...G, xp: [], items: [], mxp: [], fill: [], own: [], buy: [], gp: 0, label: 'only', [kind]: G[kind].filter(z => z[0] === s) }
  const at = +(process.env.AT || 325) * H; let k = p.snap.findIndex(z => z[0] >= at); const st = P.copy(p.snap[k][1]), W = new P.constructor(T, only, +(process.env.SEED || 5), st); W.brim.set(P.brim); W.t0 = P.t0; W.enough = P.enough; W.keep = P.keep.slice(); W.loot = P.loot; W.cushion = P.cushion; W.occ = P.occ; W.slims = false; W.estimate()
  const l = (process.env.PL || 'pool_Firemaking_95').split(',').map(n => JSON.parse(fs.readFileSync((process.env.DIRP || '/tmp/m17/pl62/') + n + '.json')).genes.map(x => C.from(x))); let w = W.launch(6, 400, l); out('launch', w && (w.T / H).toFixed(2), secs())
  for (let n = 0; n < +(process.env.N || 10); n++) { w = W.strive(w, 4); out('strive', (w.T / H).toFixed(2), w.genes.length, secs()) }
  w.genes.forEach((x, i) => { const d = w.snap[i + 1][0] - w.snap[i][0]; if (d > 900) out((w.snap[i][0] / H).toFixed(1).padStart(6), (d / 60).toFixed(0).padStart(5) + 'm', JSON.stringify(C.to(x)).slice(0, 170), 'FM', W.level(w.snap[i + 1][1].xp[4]), 'pool', (w.snap[i + 1][1].pool[4] / 1e6).toFixed(2), 'WC', W.level(w.snap[i + 1][1].xp[14])) })
}

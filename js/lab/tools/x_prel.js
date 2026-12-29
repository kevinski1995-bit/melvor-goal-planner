'use strict'
/* the fastest way to the money for slots: a GP goal alone from the state of now. SLOTS= how many, SECS= how long to search */
const fs = require('fs')
module.exports = ({ P, p, T, out, H, I, d }) => {
  const S = JSON.parse(fs.readFileSync(process.env.ST || '/tmp/m17/ev/st29b.json')).state, m = +(process.env.SLOTS || 8), pr = P.slotp, X = Math.ceil(pr[S.bank + m] - pr[S.bank]), g = I.goalOf ? I.goalOf([{ t: 'gp', qty: X }]) : null, nm = x => x.k === 'do' ? x.a.split(':').pop() + (x.c ? '+' + x.c : '') + '>' + JSON.stringify(x.u.slice(0, 3)).replace(/melvor\w:/g, '') : x.k + ' ' + (x.i !== undefined ? T.items[x.i].split(':').pop() : x.g !== undefined ? T.boosts[x.g].key.split(':').pop() : x.n || '')
  out('price of', m, 'slots', X, 'one', Math.round(pr[S.bank + 1] - pr[S.bank]), 'has', S.gp)
  for (const seed of [1, 2]) for (const secs of (process.env.SECS || '1,3,10').split(',').map(Number)) { const Q = new (I.GS())(P.T, g, seed, I.root(new (I.Core())(P.T, g), S)); Q.occ = S.occ; Q.loot = P.loot; Q.estimate(); const t = Date.now(), q = Q.launch(secs, 400, []); if (!q) { out('none', JSON.stringify(Q.why)); continue } const r = secs > 2 ? Q.strive(q, secs / 2) : q; out('seed', seed, secs, 's:', (r.T / H).toFixed(2), 'h', ((Date.now() - t) / 1000).toFixed(1) + ' s |', r.genes.map((x, k) => ((r.snap[k + 1][0] - r.snap[k][0]) / 60).toFixed(0) + 'm ' + nm(x)).join(' ; ').slice(0, 600)) }
}

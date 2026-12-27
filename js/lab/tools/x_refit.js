'use strict'
/* x_refit.js (job for xp2.js): how does a stored plan fit a running game? PL=<folder,folder ..> G=<goal> SEEDS=1,2,3 SECS=10: every attempt of refit with its limit, prices, length or the reason why not */
const fs = require('fs'); module.exports = ({ P, p, T, out, H, d }) => {
  const { Search } = require('/tmp/m17/' + (process.env.JSN || 'js59o') + '/search.js'), { Conv } = require('/tmp/m17/' + (process.env.JSN || 'js59o') + '/convert.js')
  for (const D of (process.env.PL || 'pl62').split(',')) for (const s of (process.env.SEEDS || '3').split(',')) {
    const t0 = Date.now(), Q = new Search(P.T, P.goal, +s, P.root()); Q.pools = P.pools; Q.T.loot = 1800; Q.loot = +(process.env.LOOT || 1800); Q.estimate(); const C = new Conv(P.T), g = JSON.parse(fs.readFileSync('/tmp/m17/' + D + '/' + (process.env.G || 'all80') + '.json')).genes.map(x => C.from(x)); let first = null; const t1 = Date.now()
    const q = Q.refit(g, +(process.env.SECS || 10), y => { first ??= [(Date.now() - t1) / 1000, y.T / H] }); out(D, 's' + s, 'start', ((t1 - t0) / 1000).toFixed(1) + ' s, first', JSON.stringify(Q.why || null).slice(0, 300), first ? first[0].toFixed(1) + ' s ' + first[1].toFixed(1) + ' h' : '-', '| end', ((Date.now() - t1) / 1000).toFixed(1) + ' s', q ? (q.T / H).toFixed(2) + ' h' : 'NULL', '|', (Q.fits_ || []).slice(0, 6).map(z => [z[0] === Infinity ? 'inf' : z[0], z[1], z[2], typeof z[3] === 'number' ? (z[3] / H).toFixed(1) : z[3], z[5].toFixed(1) + 's'].join('/')).join(' ')) }
}

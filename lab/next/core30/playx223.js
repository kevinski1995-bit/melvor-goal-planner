/* playx223.js: which purchases of a plan bring nothing (the plan without them is mended and takes no longer than TOL seconds more)? One line each: name, step, hour, GP */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals), TOL = +(E.TOL || 1); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.loot !== undefined ? d.loot ?? Infinity : Infinity; P.t0 = d.plan?.begun || 0; P.reserve = +(E.RES || 1); P.estimate(); P.until = Infinity
  const genes = (d.plan || d).genes.map(x => WC.from(x)), run = (l, top, k, n) => { const p = P.plan(l); return P.repair(p, top, k, n) ? p : null }, p = run(genes, Infinity, 0, 2500); if (!p) return out('NB', E.NAME || '', 'does not play')
  const end = Date.now() + 1000 * (E.SECS || 60), res = []; let n = 0
  p.genes.forEach((x, k) => { if (x.k !== 'buy' || Date.now() > end) return; n++; const b = { ...WT.boosts[x.g] }; b.key = b.key.replace(/^.*:(\D[^:]*:\d+)$/, 'x:$1').replace(/^x:/, 'x:').replace(/:(\d+)$/, '-$1'); const l = p.genes.slice(); l.splice(k, 1); const q = run(l, p.T + TOL, 0, 8); if (q && !q.genes.some(y => y.k === 'buy' && y.g === x.g)) res.push([b.key.split(':').pop(), k, +(p.snap[k][0] / H).toFixed(1), b.gp || 0, +(q.T - p.T).toFixed(0)]) })
  out('NB', E.NAME || '', (p.T / H).toFixed(1) + ' h', n + ' purchases, useless ' + res.length, (res.reduce((s, r) => s + r[3], 0) / 1e6).toFixed(2) + 'M GP', 'left at the end ' + (P.funds(p.snap[p.snap.length - 1][1]) / 1e6).toFixed(1) + 'M |', res.sort((a, b) => b[3] - a[3]).map(r => r[0] + '@' + r[2] + 'h ' + (r[3] / 1e3).toFixed(0) + 'k' + (r[4] < -1 ? ' ' + r[4] + 's' : '')).join(', '))
}

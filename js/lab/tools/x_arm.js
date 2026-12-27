'use strict'
/* the search for equipment for all fights (armour) on the plan as it plays, with its log. SECS */
module.exports = ({ P, p, T, I, out, nm, H, f }) => { const sh = i => T.items[i].split(':')[1], t0 = Date.now()
  const stat = { say: l => out('say', l.map(z => sh(z[1]) + ' net ' + (z[0] / 60).toFixed(0) + ' min at ' + z[2] + (z[5] && z[5].length ? ' ' + JSON.stringify(z[5]) : '')).join('; ')), log: o => out('  tried', sh(o.i), o.lack && o.lack.length ? JSON.stringify(o.lack) + ' ' + o.w.map(nm).join(';').slice(0, 60) : '', 'at', o.k, 'hope', (o.v / 60).toFixed(0), 'min', o.ok ? 'got ' + ((p.T - o.T) / 60).toFixed(1) : JSON.stringify(o.why ? { k: o.why.kind, w: o.why.what } : 0).slice(0, 80), ((Date.now() - t0) / 1000).toFixed(1) + ' s') }
  const q = P.armour(p, +(process.env.SECS || 30), stat); out('armour', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), 'h', ((q.T - p.T) / 60).toFixed(1) + ' min', ((Date.now() - t0) / 1000).toFixed(1) + ' s') 
  if (process.env.SAVE) { const WC = I.C(), fs = require('fs'); fs.writeFileSync(process.env.SAVE, JSON.stringify({ ...JSON.parse(fs.readFileSync(f, 'utf8')), genes: q.genes.map(x => WC.to(x)), seconds: q.T })) } }

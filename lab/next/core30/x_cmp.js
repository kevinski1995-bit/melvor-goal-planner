'use strict'
/* hours per action (and what for) in the plan against OTHER */
const fs = require('fs')
module.exports = ({ P, p, T, out, H, I }) => { const C = I.C(); const d = JSON.parse(fs.readFileSync(process.env.OTHER)); let q; try { q = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(q, 2 * p.T, 0, 200)) { out('other does not fit', JSON.stringify(P.why || q.why).slice(0, 200)); return } } catch (e) { out('ERR', e.message); return }
  out('T', (p.T / H).toFixed(2), 'other', (q.T / H).toFixed(2)); require('/tmp/m17/hours.js')(P, p, q, out, +(process.env.LEAST || 0.7)) }

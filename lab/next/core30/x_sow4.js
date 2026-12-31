'use strict'
module.exports = ({ P, p, out, H, I }) => { require('/tmp/m17/sowlib4.js')(P, out); P.loot = 1800; const secs = +(process.env.SECS || 40), q = P.sow(p, secs); out('sow', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2)); if (process.env.SAVE2) require('/tmp/m17/save2.js')(I, q); return q }

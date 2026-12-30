'use strict'
/* the state of a plan where what may go is replaced by kinds that keep their place: only FREE= places are left, and nothing can be sold for one; writes OUT= */
const fs = require('fs')
module.exports = ({ P, p, T, out, d }) => {
  const s0 = p.snap[0][1], R = P.room(p), A = Array.from(p.kinds), last = Array.from(P.usedAt_), low = P.floor_.map(x => x), N = p.genes.length, H = P.hoards(); for (let k = N - 1; k >= 0; k--) P.lower(p, k, A, low)
  const inA = new Map(A.map((i, z) => [i, z])), st = JSON.parse(JSON.stringify(d.state)), l = []; let gone = 0
  for (const i of P.lying) { const h = s0.items[i]; if (!(h > 1e-9) || H[i]) continue; const z = inA.get(i), keeps = z !== undefined && !(last[i] < 0 || h <= low[z] + 1e-9 && (P.place[i] >= 0 && !P.stack[i] || !P.stays(i, h))); if (!keeps) { delete st.items[T.items[i]]; gone++ } }
  for (const i of P.lying) if (P.prize[i] && !(s0.items[i] > 0) && P.place[i] >= 0 && !P.stack[i] && P.unit(i) < 1e9 && !P.goal.items.some(z => z[0] === i)) l.push(i)
  const n = Math.round(P.slots(s0) - (P.occ - gone) - +(process.env.FREE || 2)); l.sort((a, b) => P.unit(a) - P.unit(b)); for (const i of l.slice(0, n)) st.items[T.items[i]] = 1; st.occ = P.occ - gone + n; fs.writeFileSync(process.env.OUT, JSON.stringify({ state: st })); out('gone', gone, 'added', n, 'occ', st.occ, 'slots', P.slots(s0))
}

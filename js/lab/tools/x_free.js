'use strict'
/* what keeps its place in the bank at the start and later on, and how many places are free by that count and as the player sees it */
module.exports = ({ P, p, T, out, H, d }) => {
  const s0 = p.snap[0][1], sh = i => T.items[i].split(':').pop(), R = P.room(p), A = Array.from(p.kinds), last = Array.from(P.usedAt_), low = P.floor_.map(x => x), N = p.genes.length
  for (let k = N - 1; k >= 0; k--) P.lower(p, k, A, low)
  const at0 = { genes: p.genes, snap: { 0: p.snap[0], 1: p.snap[0] } }, keep0 = P.taken(at0, 0, A, last, 0, low)
  out('slots', P.slots(s0), 'occ', P.occ, 'filled', P.filled(s0), 'kept at the start', keep0, 'R of the first blocks', Array.from(R).slice(0, 12).join(' '))
  const inA = new Map(A.map((i, z) => [i, z])), go = [], junk = []; for (const i of P.lying) { const h = s0.items[i]; if (!(h > 1e-9)) continue; const z = inA.get(i), keeps = z !== undefined && !(last[i] < 0 || h <= low[z] + 1e-9 && (P.place[i] >= 0 && !P.stack[i] || !P.stays(i, h))); if (!keeps) (P.spare(s0, i) >= h - 1e-9 ? junk : go).push(sh(i) + ':' + Math.round(h)) }
  out('no use at all', junk.length, junk.join(' ')); out('may go', go.length, go.join(' '))
  const known = new Set(T.items); out('not known', Object.keys(d.state.items).filter(k => !known.has(k)).join(' '))
  let n = 0; for (let k = 0; k < N && n < +(process.env.N || 24); k++) { const g = p.genes[k]; if (g.k !== 'do' && g.k !== 'slots') continue; n++; const st = p.snap[k][1]; out((p.snap[k][0] / H).toFixed(2).padStart(6), (g.k === 'slots' ? 'SLOTS ' + g.n + (g.q ? ' q' : '') : g.a.split(':').pop() + '>' + g.u[0] + ' ' + (g.u[0] === 'have' ? sh(g.u[1]) : '') + (g.u[0] === 'gp' ? Math.round(g.u[2]) : '')).slice(0, 44).padEnd(46), 'slots', P.slots(st), 'R', R[k], 'free', R[k] ? P.slots(st) - R[k] : '-', 'filled', P.filled(st).toFixed(1), 'gp', Math.round(P.funds(st)), ((p.snap[k + 1][0] - p.snap[k][0]) / 60).toFixed(0) + 'm') }
}

'use strict'
/* what has to stay in the bank along the plan (keeping), what the blocks ask for (room), the slots there are: at every purchase of slots, and the most from there on */
module.exports = ({ P, p, T, out, H }) => {
  const S = p.snap, N = p.genes.length, K = P.keeping(p), R = P.room(p), most = (A, a, b) => { let m = 0; for (let i = a; i < b; i++) m = Math.max(m, A[i] || 0); return m }, at = p.genes.map((x, k) => k).filter(k => p.genes[k].k === 'slots' && S[k + 1][1].bank > S[k][1].bank), pr = P.slotp
  out('cushion', P.cushion, 'plan', (p.T / H).toFixed(1), 'keeping most', most(K, 0, N).toFixed(1), 'asked most', most(R, 0, N), 'slots at the end', P.slots(S[N][1]), 'by', JSON.stringify(P.slotsBy || null).slice(0, 100))
  at.forEach((k, n) => { const z = at[n + 1] ?? N; out(' ', (S[k][0] / H).toFixed(1), 'h', P.slots(S[k][1]), '->', P.slots(S[k + 1][1]), p.genes[k].q ? 'early' : '', ((pr[S[k + 1][1].bank] - pr[S[k][1].bank]) / 1e6).toFixed(2) + 'M', 'until the next one: keeping', most(K, k, z).toFixed(1), 'asked', most(R, k, z), '| before it', most(K, n ? at[n - 1] : 0, k).toFixed(1), most(R, n ? at[n - 1] : 0, k)) })
}

/* xp4: what `whilst` makes of a stored plan (trainings before the waits for herbs). SECS= */
module.exports = ({ P, p, T, out, H }) => {
  if (P.farm === null) return out('RES', (p.T / H).toFixed(2), 'no plots'); P.estimate(); const W = P.waits_(p), sum = W.reduce((t, k) => t + p.snap[k + 1][0] - p.snap[k][0], 0) / H, t = Date.now(), z = P.whilst(p, +(process.env.SECS || 10))
  out('RES', (p.T / H).toFixed(2), '->', (z.T / H).toFixed(2), 'waits', W.length, sum.toFixed(1), 'h ->', P.waits_(z).length, ((Date.now() - t) / 1000).toFixed(1), 's')
}

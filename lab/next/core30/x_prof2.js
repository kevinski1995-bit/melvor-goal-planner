'use strict'
/* only estimate(), again and again at 40 states of the plan: for --cpu-prof, and how long one takes */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const S = p.snap, L = []; for (let k = 0; k < 40; k++) L.push(S[Math.floor((k + 1) * (S.length - 1) / 41)][1]); const t = performance.now(); let n = 0; while (performance.now() - t < 1000 * +(process.env.SECS || 15)) { P.estimate(L[n++ % 40]); P.priced() } out('estimates', n, ((performance.now() - t) / n).toFixed(1), 'ms each')
}

'use strict'
/* charges of gloves over the plan: bought, used, left; the last purchase and what the charges were at each purchase */
module.exports = ({ P, p, T, out, nm, H }) => { const S = p.snap, N = p.genes.length, ids = T.items.map((x, i) => /_Gloves$/.test(x) ? i : -1).filter(i => i >= 0), sh = i => T.items[i].replace(/^.*:/, '')
  for (const i of ids) { const L = []; let used = 0; p.genes.forEach((x, k) => { const d = S[k + 1][1].items[i] - S[k][1].items[i]; if (x.k === 'glove' && x.i === i) L.push((S[k][0] / H).toFixed(0) + 'h ' + Math.round(S[k][1].items[i]) + '+' + Math.round(d)); else if (d < -0.01) used -= d }); if (L.length) out(sh(i), 'bought', L.length, 'times, used', Math.round(used), 'left', Math.round(S[N][1].items[i]), '|', L.join(', ').slice(0, 500)) } }

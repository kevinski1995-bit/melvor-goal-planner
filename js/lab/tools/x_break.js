'use strict'
/* where the time of a plan goes: per skill and purpose; TOP=n the n largest groups of steps (action and purpose) */
module.exports = ({ P, p, T, out, H }) => {
  const SK = T.skills.map(s => s.replace(/^.*:/, '')), S = p.snap, m = new Map(), g = new Map(), add = (M, k, t, n = 1) => { const e = M.get(k) || [0, 0]; e[0] += t; e[1] += n; M.set(k, e) }
  p.genes.forEach((x, k) => { const d = S[k + 1][0] - S[k][0]; if (!(d > 0)) return; if (x.k !== 'do') return add(m, x.k, d); const a = x.a === 'AGI' ? null : P.act(x.a), s = a ? (a.kind === 'combat' ? 'Fights' : SK[a.skill]) : 'Agility', [w, q] = P.aim(x.u); const why = w === 'xp' ? 'xp ' + (SK[q] === s ? '' : SK[q]) : w === 'mxp' ? 'mastery' : w; add(m, s + ' | ' + why, d); add(g, (x.a.replace(/melvor[A-Za-z]*:/g, '')) + ' > ' + (w === 'have' ? T.items[q].replace(/^.*:/, '') : w === 'xp' ? SK[q] : w), d) })
  const show = (M, n) => [...M].sort((a, b) => b[1][0] - a[1][0]).slice(0, n).map(([k, [t, c]]) => `${k} ${(t / H).toFixed(1)}h x${c}`).join(' ; '); out('total', (p.T / H).toFixed(2), p.genes.length); out(show(m, 40)); out(''); out(show(g, +(process.env.TOP || 45))) }

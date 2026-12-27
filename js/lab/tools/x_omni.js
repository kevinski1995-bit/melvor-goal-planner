'use strict'
/* what `omni` says at the start of a plan for what the goal still asks for (AT: at the end of these blocks). N: how many */
module.exports = ({ P, p, T, out, nm, H }) => {
  const sh = s => String(s).replace(/melvor[A-Z]\w*:/g, ''), G = P.goal.items
  const show = (st, w) => { const miss = G.filter(([i, n]) => st.items[i] < n - 1e-6).map(([i, n]) => [i, n - st.items[i]]); out('at', w, 'levels', [...P.levels(st)].join(' '), 'missing', miss.map(([i, n]) => Math.round(n) + ' ' + sh(T.items[i])).join(', '))
    const t = Date.now(), L = P.omni(st, miss, +process.env.N || 8); out('   ', Date.now() - t, 'ms'); for (const e of L) out('   ', sh(e.s[0].key), 'variant', e.s[3] || 0, (e.sum / H).toFixed(2) + ' h', 'open', (e.u / H).toFixed(2), 'work', (e.t / H).toFixed(2), 'slowest', sh(T.items[e.i]), 'brings', e.l.map(i => sh(T.items[i])).join(' ')) }
  show(P.start_, 'start'); for (const k of (process.env.AT || '').split(',').filter(Boolean).map(Number)) show(p.snap[k + 1][1], k)
}

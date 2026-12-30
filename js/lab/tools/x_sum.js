'use strict'
/* hours of a plan by action and tablets, the longest first (MIN= hours) */
module.exports = ({ P, p, T, out, H }) => {
  const M = new Map(), nm = s => String(s).replace(/melvor[A-Za-z]*:/g, ''); p.genes.forEach((x, k) => { const d = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do') { M.set('buy etc', (M.get('buy etc') || 0) + d); return } const a = P.act(x.a), b0 = a.combos && a.kind !== 'combat' ? P.bare(p, k) : -1, c = a.combos ? a.combos[b0 >= 0 ? b0 : x.c || 0] : null, tb = c && c.tabs.length ? '+' + c.tabs.map(z => T.items[z[0]].replace(/.*Familiar_/, '')).join('+') : '', kind = P.rehearses(x) ? ' [for Summoning]' : P.earns(x.u) ? ' [GP]' : ''; const key = nm(x.a) + tb + kind; M.set(key, (M.get(key) || 0) + d) })
  out('all', (p.T / H).toFixed(1), 'h', p.genes.length, 'steps'); let rest = 0; for (const [k, d] of [...M].sort((a, b) => b[1] - a[1])) if (d / H >= (+process.env.MIN || 2)) out((d / H).toFixed(1).padStart(7), k); else rest += d; out((rest / H).toFixed(1).padStart(7), 'rest')
}

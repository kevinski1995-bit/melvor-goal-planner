'use strict'
/* what harness tries: every repair with its result */
module.exports = ({ P, p, T, out, H }) => {
  P.under = true; p = P.avow ? P.avow(p) : p; const rep = P.repair, L = []; let last = ''; for (const m of ['ownwares', 'athand', 'paying']) { const f = P[m].bind(P); P[m] = (p, k, c) => { const l = f(p, k, c); last = m + ' ' + k + ' ' + p.genes[k].a.replace(/melvor\w*:/g, '') + ' ' + P.act(p.genes[k].a).combos?.[c]?.name + (l ? ' ' + l.length : ' -'); return l } }
  P.repair = function (q, lim, from, fixes, ...r) { const ok = rep.call(P, q, lim, from, fixes, ...r); L.push(last + ' | from ' + from + ' limit ' + (lim / H).toFixed(2) + ' -> ' + (ok ? (q.T / H).toFixed(2) : 'no ' + (q.why ? q.why.kind + ' ' + q.why.k : '')) + ' genes ' + q.genes.length); return ok }
  const r = P.harness(p, Date.now() + 1000 * (+process.env.S || 3)); out((p.T / H).toFixed(2), '->', (r.T / H).toFixed(2)); for (const l of L.slice(0, +process.env.N || 60)) out(' ', l)
}

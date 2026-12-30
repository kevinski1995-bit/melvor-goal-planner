'use strict'
/* after avow and harness: which move takes away a step that nothing needs any more. GREP= action */
module.exports = ({ P, p, T, out, H }) => {
  P.under = true; const re = new RegExp(process.env.GREP || 'Raw_Shark'), show = (n, q, t) => out(n.padEnd(10), (q.T / H).toFixed(2), 'h', q.genes.length, 'genes', t + ' ms |', q.genes.map((x, k) => x.k === 'do' && re.test(x.a) ? k + ': ' + ((q.snap[k + 1][0] - q.snap[k][0]) / H).toFixed(2) + ' h ' + JSON.stringify(x.u.slice(0, 3)) : '').filter(Boolean).join(' ; '))
  let q = P.avow(p); show('avow', q, 0); let t = Date.now(); q = P.harness(q, Date.now() + 5000); show('harness', q, Date.now() - t)
  const M = { excess: () => P.excess(q, 2), forgo: () => P.forgo(q, 2, () => {}).p, omit: () => { const z = P.omit(q, 3); return z.p || z }, clean: () => P.clean(q), lessen: () => P.lessen(q) || q, vend: () => P.vend(q, 2), jilt: () => { const z = P.jilt(q, 2); return z.p || z }, serves: () => P.serves(q), rally: () => P.rally(q), crumbly: () => P.crumbly(q, 2) }
  for (const n of Object.keys(M)) { t = Date.now(); let z; try { z = M[n]() } catch (e) { out(n, 'threw', String(e && e.message || JSON.stringify(e)).slice(0, 120)); continue } if (Array.isArray(z)) { const y = P.plan(z); if (!P.repair(y, Infinity, 0, 60)) { out(n, 'list does not play'); continue } z = y } if (z && z.T) show(n, z, Date.now() - t); else out(n, 'gives', typeof z) }
}

'use strict'
/* other tablets for several steps at once: SETS="442:+Pig+Devil,473:+Pig+Devil" (names as in x_names.js; ~ in front of a name: add these tablets to the potion that is there); then lessen, excess, vend, medley, forgo. SAVE2 */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const SM = P.SUM, S = p.snap; for (const V of process.env.SETS.split(';')) {
    const t = Date.now(), q = P.clone(p); let k0 = 1e9, bad = false; for (const z of V.split(',')) { const [k_, name_] = z.split(':'), k = +k_, x = p.genes[k], a = P.act(x.a), now = a.combos[x.c || 0].name.replace(/\+.*$/, ''), name = name_[0] === '~' ? now + name_.slice(1) : name_, c = a.combos.findIndex(y => y.name === name); if (c < 0) { out('no', x.a, name); bad = true; break } q.genes[k] = { ...x, c, e: undefined }; k0 = Math.min(k0, k) } if (bad) continue
    P.bold = true; let ok; try { ok = P.repair(q, 1.5 * p.T, k0, 900) } finally { P.bold = false } if (!ok) { out(V, 'no', q.why && JSON.stringify(q.why).slice(0, 200)); continue }
    const r = [q.T], xp = y => (y.snap[y.snap.length - 1][1].xp[SM] / 1e6).toFixed(2); let y = P.lessen(q) || q; r.push(y.T); y = P.excess(y, 2); r.push(y.T); y = P.vend(y, 2); r.push(y.T); y = P.medley(y, Date.now() + 1500); r.push(y.T); y = P.forgo(y, 2.5, () => {}).p; r.push(y.T); y = P.lessen(y) || y; r.push(y.T); out(V, (p.T / H).toFixed(1), '->', r.map(x => (x / H).toFixed(1)).join(' > '), 'Summoning M', xp(p), xp(y), ((Date.now() - t) / 1000).toFixed(1) + ' s', y.genes.length); if (process.env.DIFF) require('/tmp/m17/hours.js')(P, p, y, out, 0.6); if (process.env.SAVE2) require('/tmp/m17/save2.js')(I, y)
  }
}

/* playx275.js: where a thing comes from and where it goes: ITEM=<regex on the names>, MIN=<share of the sum, default 0.01> */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('PLAN does not play', p.why && p.why.kind)
  const sh = s => String(s).replace(/melvor\w+:/g, ''), re = new RegExp('^(' + E.ITEM + ')$'), S = p.snap; out('PLAN', (p.T / H).toFixed(2), 'h')
  WT.items.forEach((n, i) => { if (!re.test(sh(n))) return; const m = new Map(); let inn = 0, outg = 0; p.genes.forEach((x, k) => { const q = S[k + 1][1].items[i] - S[k][1].items[i], w = (q > 0 ? '+ ' : '- ') + (x.k === 'do' ? sh(x.a) + ' ' + sh(P.vars[x.c || 0]?.name || '').replace(/^.*#/, '#') : x.k); if (!q) return; const z = m.get(w) || [0, 0, 0]; z[0] += q; z[1]++; z[2] += S[k + 1][0] - S[k][0]; m.set(w, z); if (q > 0) inn += q; else outg -= q })
    out('I', sh(n), 'start', Math.round(S[0][1].items[i]), 'end', Math.round(S[p.genes.length][1].items[i]), 'in', Math.round(inn), 'out', Math.round(outg), '|', [...m].filter(([, z]) => Math.abs(z[0]) > (+(E.MIN || 0.01)) * Math.max(inn, outg)).sort((a, b) => b[1][0] - a[1][0]).map(([w, z]) => `${w} ${Math.round(z[0])} (${z[1]}x ${(z[2] / H).toFixed(1)} h)`).join(', ')) })
}

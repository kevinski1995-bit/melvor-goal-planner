'use strict'
/* what are the gloves of a saved plan worth? each block that wears gloves: without them, the purchase goes, the money step before earns that much less */
module.exports = ({ P, p, T, out, nm, H, f }) => {
  const gl = x => x.k === 'glove', S = p.snap; out(f.split('/').pop(), 'T', (p.T / H).toFixed(2), 'genes', p.genes.length)
  for (let k = 0; k < p.genes.length; k++) {
    const x = p.genes[k]; if (x.k !== 'do' || !x.c || x.a === 'AGI') continue; const st = S[k][1], a = P.tier(st, x.a) || P.act(x.a); if (!a.combos || !a.combos[x.c]) continue
    for (const i of P.supplies(a, x.c)) { if (!P.glove.has(i)) continue
      const used = st.items[i] - S[k + 1][1].items[i], c = P.what(st, a, x.c, new Set([i]), x.u); if (c === x.c) continue
      let j = k - 1; while (j >= 0 && !(gl(p.genes[j]) && p.genes[j].i === i)) j--; const price = j < 0 ? 0 : P.funds(S[j][1]) - P.funds(S[j + 1][1])
      let m = (j < 0 ? k : j) - 1; while (m >= 0 && !(p.genes[m].k === 'do' && p.genes[m].u[0] === 'gp')) m--
      const res = []
      const tryit = (name, make) => { const q = P.clone(p); q.genes = make(); let ok; const t0 = Date.now(); try { ok = P.repair(q, p.T * 1.2 + 36000, 0, 200) } catch (e) { ok = 'crash ' + e.message } res.push(name + ' ' + (ok === true ? ((q.T - p.T) / 60).toFixed(1) + ' min' : ok) + ' (' + (Date.now() - t0) + ' ms)'); return q }
      const base = () => p.genes.map((y, n) => n === k ? { ...x, c } : y)
      tryit('keep the purchase', base)
      if (j >= 0) { tryit('no purchase', () => { const g = base(); g.splice(j, 1); return g })
        if (m >= 0) { const y = p.genes[m]; tryit('money less', () => { const g = base(), left = y.u[2] - price; g[m] = { ...y, u: ['gp', y.u[1], Math.max(1, left)] }; g.splice(j, 1); return g }); tryit('no money step', () => { const g = base(); g.splice(j, 1); g.splice(m, 1); return g }) } }
      out(String(k).padStart(3), (S[k][0] / H).toFixed(2) + ' h', ((S[k + 1][0] - S[k][0]) / 60).toFixed(0) + ' min', nm(x).slice(0, 60), '| used', Math.round(used), 'price', Math.round(price), '|', res.join(', ')) }
  }
}

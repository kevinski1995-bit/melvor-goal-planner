'use strict'
/* step K= with A= instead: state inside the block at the failures number F=a,b */
module.exports = ({ P, p, T, out, H }) => {
  const nm = x => x.k === 'do' ? x.a.split(':').slice(-1)[0] + (x.c ? '#' + x.c : '') + '>' + JSON.stringify(x.u).slice(0, 60) + JSON.stringify(Object.fromEntries(Object.entries(x).filter(z => !'kacu'.includes(z[0])))) : x.k; P.under = true
  const k = +process.env.K, x = p.genes[k], [t, st] = p.snap[k], z = P.during(st, () => P.src(st, 'gp', 0)).filter(z => z[0].key.includes(process.env.A) && z[2].every(q => P.has(st, q))).sort((a, b) => a[1] - b[1])[0], y = P.do(z, x.u), q = P.clone(p); q.genes = p.genes.map(g => g === x ? y : g)
  let n = 0, on = null; const F = P.simulate, G = P.perform, want = process.env.F.split(',').map(Number)
  P.perform = function (s, t, g, k, l, o) { const t0 = t, a = s.items.slice(), x0 = s.xp.slice(); try { return G.call(this, s, t, g, k, l, o) } catch (e) { on = [g, k, t0, a, x0, s]; throw e } }
  P.simulate = function (pl, from, lim) { on = null; try { return F.call(this, pl, from, lim) } catch (e) { n++; if (want.includes(n)) { out('fail', n, 'at', e.k, e.kind, e.kind === 'item' ? T.items[e.what].split(':').pop() : e.what, (e.amt || 0).toFixed(1)); for (let i = e.k - 2; i < e.k + 4; i++) out('    gene', i, nm(pl.genes[i])); if (on) { const [g, k, t0, a, x0, s] = on; out('   begun', (t0 / H).toFixed(2), 'mole', a[34].toFixed(0), 'octo', a[35].toFixed(0), 'fxp', x0[12].toFixed(0), '-> now', s.items[34].toFixed(0), s.items[35].toFixed(0), s.xp[12].toFixed(0)) } } throw e } }
  const ok = P.repair(q, p.T + 360000, k, 60); out(ok, (q.T / H).toFixed(2), n)
}

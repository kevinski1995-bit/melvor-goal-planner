'use strict'
/* every combat potion and every familiar for the long fights (MIN h): what the whole plan says. BL=36,40: only these blocks */
module.exports = ({ P, p, T, out, nm, H, f }) => {
  const MIN = +process.env.MIN || 2, BL = (process.env.BL || '').split(',').filter(Boolean).map(Number); P.estimate(p.snap[0][1]); out(f.split('/').pop(), (p.T / H).toFixed(3), 'Herblore', P.level(p.snap[0][1].xp[T.skills.findIndex(s => s.endsWith(':Herblore'))]))
  for (let k = 0; k < p.genes.length; k++) { const x = p.genes[k], d = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || x.a === 'AGI' || (BL.length ? !BL.includes(k) : d < MIN * H)) continue; const a = P.act(x.a); if (a.kind !== 'combat') continue; const st = p.snap[k][1], l = []
    out('  ', k, nm(x).slice(0, 70), (d / H).toFixed(2), 'h', 'Def', st.xp[P.DEF] | 0, 'has', T.cpots.filter(z => st.items[z.i] > 5).map(z => T.items[z.i].split(':').pop() + ':' + Math.round(st.items[z.i])).join(' ').slice(0, 200))
    for (let n = 0; n < T.cpots.length; n++) { const i = T.cpots[n].i; if (!(P.unit(i) < 1e15)) continue; const q = P.clone(p), c = P.vary(P.vars[x.c || 0], { pot: n }), le = P.leash; q.genes[k] = { ...x, c, e: undefined }; P.leash = 0; let ok = false; try { ok = P.repair(q, p.T + 2 * H, k, 60) } catch (e) {} P.leash = le; if (ok) l.push([(q.T - p.T) / 60, T.items[i].split(':').pop(), P.unit(i)]) }
    out('      ', l.sort((a, b) => a[0] - b[0]).slice(0, 8).map(z => z[1] + ' ' + z[0].toFixed(0) + ' min').join(', ') || 'none within 2 h') } }

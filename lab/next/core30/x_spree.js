'use strict'
/* sprees as a trial outside of the core: whole stretches of blocks for money and the purchases among them go at once, the repair puts back what is needed. SECS */
module.exports = ({ P, p, T, out, nm, H, f }) => {
  const LOG = process.env.LOG, name = f.split('/').pop(), money = x => x.k === 'do' && x.a !== 'AGI' && P.earns(x.u) && x.u[0] !== 'goal', shop = x => x.k === 'glove' || x.k === 'slots' || x.k === 'ord' || x.k === 'item' && !P.gearItem[x.i] && !P.eqItem[x.i]
  const sprees = (p, secs, most = 1800) => {
    const end = Date.now() + 1000 * secs, L = P.leash, stat = { tried: 0, ok: 0 }; P.leash = 0; const vain = new Set(); try { for (let more = true; more && Date.now() < end;) {
      more = false; const g = p.genes, S = p.snap, N = g.length, len = k => S[k + 1][0] - S[k][0], runs = []
      for (let a = 0; a < N; a++) { if (!money(g[a])) continue; let b = a, t = 0, gap = 0, last = a; const at = [a]; for (let k = a; k < N; k++) { if (money(g[k])) { t += len(k); last = k; gap = 0; if (k > a) at.push(k) } else if (g[k].k === 'do') { gap += len(k); if (gap > most) break } } b = last; while (b + 1 < N && shop(g[b + 1])) b++; runs.push([a, b, t, at]); }
      // every pair: from money block i to money block j (with the purchases behind it)
      const l = []; for (const [a, b, , at] of runs) for (let n = 0; n < at.length; n++) { let t = 0; for (let m = 0; m <= n; m++) t += len(at[m]); if (t < Math.max(300, 0.004 * p.T)) continue; let e = at[n]; while (e + 1 < N && shop(g[e + 1])) e++; l.push([t, a, e]) }
      l.sort((x, y) => y[0] - x[0]); for (const [t, a, e] of l) { if (Date.now() > end) break; const no = new Set(); for (let k = a; k <= e; k++) if (money(g[k]) || shop(g[k])) no.add(g[k]); const id = [...no].filter(money).map(x => x.a + (x.c || 0) + x.u[0] + Math.round(x.u[2] || 0)).join('|'); if (vain.has(id)) continue; vain.add(id); stat.tried++
        const q = P.clone(p); q.genes = g.filter(x => !no.has(x)); let ok = false; const was = P.due; P.due = Math.min(was || Infinity, Date.now() + 1500); try { ok = P.repair(q, p.T - 1, a, 80) } catch (z) { if (LOG) out(String(z.stack).slice(0, 200)) } finally { P.due = was } if (LOG > 1) out('     ', a, e, (t / 60).toFixed(0), 'min', ok, ok ? (q.T / H).toFixed(2) : ''); if (ok && P.score(q) < P.score(p) - 1) { if (LOG) out('   ', a + '-' + e, (t / 60).toFixed(0), 'min of money gone', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2)); p = q; stat.ok++; more = true; break } } } } finally { P.leash = L } return [p, stat] }
  P.estimate(p.snap[0][1]); const t = Date.now(), [q, s] = sprees(p, +process.env.SECS || 3); out(name, (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), 'h', JSON.stringify(s), Date.now() - t, 'ms')
  if (process.env.GEN) q.genes.forEach((x, k) => out('   ', k, (q.snap[k][0] / H).toFixed(2), ((q.snap[k + 1][0] - q.snap[k][0]) / 60).toFixed(1), 'gp', Math.round(P.funds(q.snap[k + 1][1])), nm(x).slice(0, 110)))
}

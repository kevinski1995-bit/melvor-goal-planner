/* playx241.js: when does each skill get its experience in a plan: hours at which it has 10, 50 and 100 % of 99 (or of what it ends with) */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const sh = s => String(s).replace(/melvor\w+:/g, '')
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.reserve = +(E.RES || 1); P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const p = P.plan(d.plan.genes.map(x => WC.from(x))); if (!P.repair(p, Infinity, 0, 300)) return out('S does not play'); out('S', (p.T / H).toFixed(1), 'h', p.genes.length)
  const n = p.snap.length - 1, L = WT.skills.map((s, j) => { const a = p.snap[0][1].xp[j], b = Math.min(13034431, p.snap[n][1].xp[j]); if (!(b > a + 1)) return null; const at = f => { const q = a + f * (b - a); const k = p.snap.findIndex(z => z[1].xp[j] >= q - 1e-3); if (k <= 0) return 0; const u = p.snap[k - 1], v = p.snap[k]; return (u[0] + (v[0] - u[0]) * (q - u[1].xp[j]) / Math.max(1e-9, v[1].xp[j] - u[1].xp[j])) / H }; return [sh(s), at(0.1), at(0.5), at(0.9999)] }).filter(z => z)
  L.sort((x, y) => x[2] - y[2]); for (const [s, a, b, c] of L) out('S', s.padEnd(13), a.toFixed(0).padStart(5), b.toFixed(0).padStart(5), c.toFixed(0).padStart(5))
}

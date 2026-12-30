'use strict'
/* where each thing of the goal comes from at the blocks AT=k,k: pieces an hour of the best sources (with every variant: gloves, tablets), and what the plan has of it before each long step */
module.exports = ({ P, p, T, out, nm, H }) => {
  const sh = s => String(s).replace(/melvor[A-Z]\w*:/g, '').replace(/_Seeds?$/, ''), S = p.snap, G = P.goal.items
  out('has   ', G.map(([i]) => sh(T.items[i]).slice(0, 8).padStart(8)).join(' ')); p.genes.forEach((x, k) => { if (x.k === 'do' && S[k + 1][0] - S[k][0] > 1800) out(String(k).padStart(3), ((S[k + 1][0] - S[k][0]) / H).toFixed(1).padStart(5) + 'h', G.map(([i]) => (S[k + 1][1].items[i] - S[k][1].items[i]).toFixed(0).padStart(8)).join(' '), sh(x.a)) })
  for (const k of process.env.AT.split(',').map(Number)) { const st = P.copy(S[k][1]); out('at', k, (S[k][0] / H).toFixed(1), 'h, Thieving', P.level(st.xp[13]))
    const R = new Map(); for (const b of T.acts) { if (!T.tiers[b.key]) continue; const a = P.tier ? P.tier(st, b.key) : P.act(b.key); if (!a || a.reqs && a.reqs.some(r => !P.has(st, r))) continue; if (b.skill !== 13) continue
      for (let c = 0; c < Math.min(12, (a.combos || [0]).length || 1); c++) { try { const g = P.gearFor(st, a, c, ['have', G[0][0], 1e9]), r = P.rec(st, a, c, g); for (let n = 0; n < r.n; n++) if (G.some(z => z[0] === r.it[n]) && r.iq[n] > 0) { const l = R.get(r.it[n]) || []; l.push([r.iq[n] * H, sh(b.key) + (c ? '+' + sh(a.combos[c].name || c) : '')]); R.set(r.it[n], l) } } catch (e) { } } }
    for (const [i, q] of G) { const l = (R.get(i) || []).sort((a, b) => b[0] - a[0]).slice(0, 5); out('  ', sh(T.items[i]).padEnd(14), 'has', st.items[i].toFixed(0).padStart(5), l.map(z => z[0].toFixed(1) + ' ' + z[1]).join(', ')) } }
}

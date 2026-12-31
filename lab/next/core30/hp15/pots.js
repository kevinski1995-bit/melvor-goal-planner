/* potions: what goes in and XP per herb at the state before step K */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals), nm = i => T.items[i].split(':')[1]; WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = 1800; P.t0 = 0; P.estimate()
  const st = P.copy(P.start_); st.xp = Array.from(st.xp); st.xp[7] = 5e6; const seen = new Set(); for (const a of P.T.acts) { if (a.skill !== 7) continue; const k = a.key.split(':')[1]; if (seen.has(k) || !a.reqs.every(q => P.has(st, q))) continue; seen.add(k); const r = P.rec(st, a, 0, []); if (!r) continue; const L = []; for (let n = 0; n < r.n; n++) if (r.iq[n] < 0) L.push(nm(r.it[n]) + ' ' + (-r.iq[n] * 2).toFixed(2)); out(k, 'level', a.level, 'xp/h', Math.round(P.xpr(a, r, 7) * H), 'per brew', (P.xpr(a, r, 7) * a.ms / 1000).toFixed(1), L.join(' + ')) }
}

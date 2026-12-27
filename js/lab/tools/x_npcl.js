'use strict'
/* all actions of skill SK (13 = Thieving) at the blocks AT=k,k: XP and GP an hour (goods sold), without and with the variant of the block (gloves). MX: also with this mastery level */
module.exports = ({ P, p, T, out, nm, H, f }) => {
  const SK = +(process.env.SK || 13), sh = s => String(s).replace(/melvor[A-Z]\w*:/g, ''), S = p.snap
  for (const k of process.env.AT.split(',').map(Number)) {
    const st = P.copy(S[k][1]); if (process.env.LVL) st.xp[SK] = Math.max(st.xp[SK], P.X(+process.env.LVL)); const x = p.genes[k], a0 = x.a === 'AGI' ? null : P.act(x.a), L = []; P.look ? P.look(p, k) : 0
    out('at', k, (S[k][0] / H).toFixed(2), 'h', nm(x).slice(0, 80), 'level', P.level(st.xp[SK]), 'gp', Math.round(st.gp))
    for (const b of T.acts) { if (b.skill !== SK || !T.tiers[b.key]) continue; const a = P.tier ? P.tier(st, b.key) : P.act(b.key); if (a.reqs && a.reqs.some(r => !P.has(st, r))) continue
      const l = [0]; if (a0 && a0.combos && a.combos) { const n = a0.combos[x.c || 0].name, c = a.combos.findIndex(z => z.name === n); if (c > 0) l.push(c) } if (process.env.GL && a.combos) { const c = a.combos.findIndex(z => sh(z.name || '') === process.env.GL); if (c > 0 && !l.includes(c)) l.push(c) }
      for (const c of l) for (const mx of (process.env.MX ? [null, +process.env.MX] : [null])) { const m = a.m, was = m >= 0 ? st.mxp[m] : 0; if (mx !== null && m >= 0) st.mxp[m] = Math.max(was, P.X(mx)); let r; try { const g = P.gearFor(st, a, c, ['xp', SK, 1e9]); r = P.rec(st, a, c, g); let v = r.gp || 0, rest = 0; for (let n = 0; n < r.n; n++) { const i = r.it[n], q = r.iq[n]; if (q > 0) rest += q * P.sell[i]; else if (P.mat && P.mat[i]) v += q * P.mat[i] } L.push([P.xpr(a, r, SK) * H, v * H, rest * H, sh(b.key) + (c ? ' [' + sh(a.combos[c].name) + ']' : '') + (mx !== null ? ' m' + mx : ' m' + (m >= 0 ? P.level(was) : '-')), r.hurt > 0 ? 'hurt ' + (r.need * H).toFixed(0) : '', r.mxp ? (r.mxp * H).toFixed(0) : '']) } catch (e) { L.push([0, 0, 0, sh(b.key) + ' ' + String(e).slice(0, 60)]) } if (m >= 0) st.mxp[m] = was }
    }
    for (const z of L.sort((a, b) => b[0] - a[0]).slice(0, +process.env.N || 24)) out('   ', String(Math.round(z[0])).padStart(8), 'xp/h', String(Math.round(z[1])).padStart(9), 'gp/h', String(Math.round(z[2])).padStart(9), 'goods/h ', z[3], z[4], 'mxp/h', z[5]); if (P.look) P.look(p)
  }
}

'use strict'
/* XP and GP per hour of every thieving action in the state of a plan at AT hours, without and with gloves (GP: price of the charges taken off) */
module.exports = ({ P, p, T, out, nm, H, f }) => {
  const S = p.snap, gi = T.items.indexOf('melvorF:Thieving_Gloves'), th = T.skills.indexOf('melvorD:Thieving'), lv = x => { let n = 1; while (n < 99 && T.xpt[n] <= x + 1e-6) n++; return n }, SEC = 1800
  for (const at of (process.env.AT || '0').split(',').map(Number)) { let k = S.findIndex(z => z[0] >= at * H); if (k < 0) k = S.length - 1; const s0 = S[k][1]; out('at', at, 'h: thieving', lv(s0.xp[th]), 'gp', Math.round(s0.gp), 'pool', Math.round(s0.pool[th] / 1000) + 'k')
    for (const [key, l] of Object.entries(T.tiers)) { const a0 = T.acts[l[0]]; if (a0.skill !== th || a0.kind === 'altmagic' || !P.act(key)) continue; const res = []
      for (const glove of [0, 1]) { const st = P.copy(s0); st.items = Array.from(st.items); if (glove) st.items[gi] = 50000; st.ok = 0; st.cm = undefined; const a = P.tier(st, key) || P.act(key); let c = 0; if (glove) { c = -1; for (const q of Object.keys(a.combos || {})) { const u = P.supplies(a, +q); if (u.length === 1 && u[0] === gi) { c = +q; break } } if (c < 0) { res.push('no glove variant'); continue } }
        const x0 = st.xp[th], g0 = P.value ? st.gp : 0, f0 = P.funds(st), ch = st.items[gi]; try { const z = P.play(st, 0, { k: 'do', a: key, c, u: ['sec', 0, SEC] }); const u = ch - st.items[gi]; res.push((glove ? 'gloves ' : 'bare ') + 'xp/h ' + ((st.xp[th] - x0) * H / SEC / 1000).toFixed(1) + 'k gp/h ' + ((st.gp - g0) * H / SEC / 1000).toFixed(0) + 'k' + (glove ? ' charges/h ' + Math.round(u * H / SEC) : '')) } catch (e) { res.push('no: ' + (e.kind || e.message)) } }
      out('  ', key.split(':').pop().padEnd(18), res.join(' | ')) } }
}

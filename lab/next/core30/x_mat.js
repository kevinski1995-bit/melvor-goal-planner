'use strict'
/* rates per hour of the 24 seeds (or the goal's items) of every source, in the state of a plan at AT hours. writes OUT */
const fs = require('fs')
module.exports = ({ P, p, T, out, nm, H, f }) => {
  const S = p.snap, items = JSON.parse(fs.readFileSync(process.env.ITEMS)), ix = items.map(z => T.items.indexOf(z)), SEC = 1800, res = {}
  for (const at of process.env.AT.split(',').map(Number)) { let k = S.findIndex(z => z[0] >= at * H); if (k < 0) k = S.length - 1; const s0 = P.copy(S[k][1]); s0.items = Array.from(s0.items); s0.items[T.items.indexOf('melvorD:Shark')] += 4000; s0.items[T.items.indexOf('melvorF:Thieving_Gloves')] = 50000; s0.ok = 0; s0.cm = undefined; P.relink(s0)
    const seen = new Map(); for (const i of ix) for (const z of P.src(s0, 'item', i)) { if (!z[0] || !z[2].every(r => P.has(s0, r))) continue; const key = z[0].key + '|' + (z[3] || 0); if (!seen.has(key)) seen.set(key, z) }
    // all variants of thieving with gloves alone and with nothing
    const gi = T.items.indexOf('melvorF:Thieving_Gloves'), th = T.skills.indexOf('melvorD:Thieving'); for (const [key, l] of Object.entries(T.tiers)) { const a0 = T.acts[l[0]]; if (a0.skill !== th || a0.kind === 'altmagic' || !P.act(key)) continue; const a = P.tier(s0, key) || P.act(key); for (const q of Object.keys(a.combos || {})) { const u = P.supplies(a, +q); if (u.length === 1 && u[0] === gi) { seen.set(key + '|' + q, [a, 0, [], +q]); break } } }
    const R = []; for (const [key, z] of seen) { const st = P.copy(s0); st.items = Array.from(st.items); st.free = Array.from(st.free); const [a, c] = key.split('|'); try { P.play(st, 0, { k: 'do', a, c: +c, u: ['sec', 0, SEC] }); const v = ix.map(i => (st.items[i] - s0.items[i]) * H / SEC); if (v.some(x => x > 1e-6)) R.push({ key, v, gp: (st.gp - s0.gp) * H / SEC }) } catch (e) { R.push({ key, err: e.kind || e.message }) } }
    res[at] = R; out('at', at, 'sources', R.filter(r => r.v).length, 'not possible', R.filter(r => r.err).length, [...new Set(R.filter(r => r.err).map(r => r.key + ':' + r.err))].slice(0, 8).join(' ').slice(0, 300)) }
  fs.writeFileSync(process.env.OUT, JSON.stringify({ items, res }))
}

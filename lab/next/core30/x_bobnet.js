'use strict'
/* at the steps STEPS= of plan p: GP an hour of every way to steal, gloves with charges paid, and the best ways of P.earners */
module.exports = ({ P, p, T, out, H }) => {
  const steps = process.env.STEPS.split(',').map(Number), I = T.items.findIndex(x => /:Thieving_Gloves$/.test(x))
  for (const k of steps) { const st = p.snap[k][1], L = []; for (const a of P.acts || []) { }
    out('--- step', k, 'at', (p.snap[k][0] / H).toFixed(1), 'h, Thieving XP', Math.round(st.xp[13]), 'gloves', P.glovePrice(st, I))
    for (const q of ['BOB_THE_FARMER', 'MARAUDER', 'MERCHANT', 'GOLBIN_CHIEF', 'LUMBERJACK', 'Raw_Magic_Fish']) { const key = (Object.values(T.acts).find(z => z && z.key && z.key.endsWith(':' + q)) || {}).key; let a; if (!key) { out(q, 'no key'); continue } try { a = P.tier(st, key) } catch (e) { out(key, 'unknown'); continue } if (!a || !a.combos) { out(key, a ? 'no variants' : '-'); continue }
      const M = []; a.combos.forEach((c, n) => { let g, r; try { g = P.gearFor(st, a, n, ['gp', 0, 1]); r = P.rec(st, a, n, g) } catch (e) { if (!module.exports.said) { module.exports.said = 1; out('ERR', String(e && e.stack || JSON.stringify(e)).slice(0, 300)) } return } if (!r) { if (!module.exports.nil) { module.exports.nil = 1; out('no rate', key, n) } return } let q = 0, ch = 0; for (const y of r.neg) if (r.it[y] === I) { ch = -r.iq[y] * H; q += ch / T.gloves_?.[1] || 0 } const v = P.value(r) * H; M.push([c.name || 'plain', v, ch]) })
      M.sort((x, y) => y[1] - x[1]); out(key.replace(/melvor.:/, ''), M.filter(m => /^(plain|\+Thieving_Gloves|\+Leprechaun|\+Leprechaun\+Yak|\+Leprechaun\+Thieving_Gloves|\+Leprechaun\+Yak\+Thieving_Gloves)$/.test(m[0])).map(m => m[0] + ' ' + (m[1] / 1000).toFixed(0) + 'k' + (m[2] ? ' (charges ' + m[2].toFixed(0) + '/h)' : '')).join(' | ')) } }
}

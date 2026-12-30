'use strict'
module.exports = ({ P, p, T, out, nm, H }) => {
  const sh = s => String(s).replace(/melvor[A-Z]\w*:/g, ''), st = P.copy(P.start_); st.xp[13] = Math.max(st.xp[13], P.X(55)); const miss = P.goal.items
  for (const [i, n] of miss) for (const s of P.src(P.start_, 'item', i) || []) { const a0 = P.act(s[0].key); if (a0.skill !== 13) continue; const a = P.tier(st, s[0].key), r = P.rec(st, a, 0, P.gearFor(st, a, 0, ['have', i, n])); out(sh(T.items[i]), n, sh(s[0].key), 'row kind', s[0].kind, 'skill', s[0].skill, 'act kind', a0.kind, 'inp', JSON.stringify(a0.inp || null), 'variant', s[3] || 0, 'price', (s[1] * n / H).toFixed(2), 'h; real', (n / (P.item(r, i) * r.aps) / H).toFixed(2), 'h aps', r.aps) }
}

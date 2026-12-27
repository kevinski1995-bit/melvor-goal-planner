'use strict'
module.exports = ({ P, p, T, out, nm, H }) => {
  const sh = s => String(s).replace(/melvor[A-Z]\w*:/g, ''), miss = P.goal.items, S = p.snap
  const one = (w, st, key, c) => { const a = P.tier(st, key), r = P.rec(st, a, c, P.gearFor(st, a, c, ['have', miss[0][0], 60])); out(w, key.slice(-24), 'c', c, 'lv', P.level(st.xp[13]), 'aps', r.aps.toFixed(4), 'xp', P.xpr(a, r, 13) * H | 0, 'gp', r.gp * H | 0, miss.map(([i]) => sh(T.items[i]) + ' ' + (P.item(r, i) * r.aps * H).toFixed(2)).join(', '), '| n', r.n, 'first', [...Array(Math.min(6, r.n))].map((_, k) => sh(T.items[r.it[k]]) + ' ' + (r.iq[k] * H).toFixed(2)).join(' ')) }
  const st = P.copy(P.start_); st.xp[13] = Math.max(st.xp[13], P.X(55)); one('start55', st, 'melvorF:BOB_THE_FARMER', 0); one('start55', st, 'melvorF:BOB_THE_FARMER', 1)
  for (const k of [65, 73, 74]) { const x = p.genes[k]; one('block' + k, S[k][1], x.a, x.c || 0); out('   end', nm(x).slice(0, 90), 'have before', miss.map(([i]) => S[k][1].items[i].toFixed(1)).join(' '), 'after', miss.map(([i]) => S[k + 1][1].items[i].toFixed(1)).join(' ')) }
}

'use strict'
/* fastest ways to GP from the start: seconds per 1000 GP, for the state of a plan at AT hours */
module.exports = ({ P, p, T, out, H }) => {
  const at = +(process.env.AT || 0); let k = 0; while (k < p.genes.length && p.snap[k + 1][0] <= at * H) k++; const st = p.snap[k][1]
  out('at', (p.snap[k][0] / H).toFixed(2), 'bank', st.bank, 'slots', P.slots(st), 'filled', P.filled(st), 'gp', Math.round(P.funds ? P.funds(st) : st.gp)); const lv = x => { let l = 1; while (l < 120 && P.X(l + 1) <= x + 1e-9) l++; return l }
  out(T.skills.map((s, i) => s.split(':')[1].slice(0, 6) + ' ' + lv(st.xp[i])).join(', '))
  let sum = 0; const n = st.bank; for (let i = 0; i < 12; i++) { const c = P.slotp[n + i]; sum += c; if (i < 3 || i === 9 || i === 11) out('slot', n + i + 1, Math.round(c), 'sum', Math.round(sum)) }
  const l = (P.src(st, 'gp', 0) || []).map(s => ({ s, ok: !(s[2] || []).some(r => !P.has(st, r)) })).sort((a, b) => a.s[1] - b.s[1]); const nm = c => c ? P.combo(c).map(i => T.items[i].split(':').pop()).join('+') : '-'
  let c = 0; for (const { s, ok } of l) { if (!ok && !process.env.ALL) continue; if (c++ > +(process.env.TOP || 16)) break; let v = '?'; try { v = nm(s[3]) } catch (e) { v = String(s[3]) } out((1000 / s[1] * 3.6).toFixed(0).padStart(6) + 'k GP/h', s[0].key, v, ok ? '' : 'LOCKED ' + JSON.stringify((s[2] || []).filter(r => !P.has(st, r))).slice(0, 80)) }
}

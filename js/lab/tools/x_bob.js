'use strict'
/* rate of an item along a saved plan: per block that lasts, how many per hour, level, mastery, pool, gear */
module.exports = ({ P, p, T, out, nm, H, f }) => {
  const it = T.items.indexOf(process.env.IT || 'melvorD:Magic_Tree_Seed'), S = p.snap, lv = x => { let n = 1; while (n < 99 && T.xpt[n] <= x + 1e-6) n++; return n }; out(f.split('/').pop(), 'T', (p.T / H).toFixed(2))
  let acc = null; const say = z => { if (z) out(z.t0.toFixed(1).padStart(6), (z.h).toFixed(2).padStart(6) + ' h', z.a.padEnd(18), 'got', z.n.toFixed(1), 'per h', (z.n / z.h).toFixed(2), '| lv', z.lv, 'mast', z.ma, 'pool', z.po, '| gp/h', Math.round(z.gp / z.h / 1000) + 'k |', z.g.slice(0, 150)) }
  p.genes.forEach((x, k) => { if (x.k !== 'do') return; const st = S[k][1], en = S[k + 1][1], h = (S[k + 1][0] - S[k][0]) / H, a = P.act(x.a); if (h < 0.05) return; const n = en.items[it] - st.items[it], s = a.skill, m = T.mids.findIndex(z => (z.id || z) === (a.mast || a.id))
    const g = [...(p.uses[k] || [])].map(i => T.items[i].split(':')[1]).join(' '), key = x.a + '|' + (x.c || 0), z = { t0: S[k][0] / H, h, a: x.a.split(':').pop().slice(0, 18), n, lv: (s >= 0 ? lv(st.xp[s]) + '>' + lv(en.xp[s]) : '-'), ma: m >= 0 ? lv(st.mxp[m]) + '>' + lv(en.mxp[m]) : a.m >= 0 ? lv(st.mxp[a.m]) + '>' + lv(en.mxp[a.m]) : '-', po: s >= 0 && st.pool[s] !== undefined ? Math.round(st.pool[s] / 1000) + '>' + Math.round(en.pool[s] / 1000) + 'k' : '', gp: en.gp - st.gp, g }
    say(z) })
}

'use strict'
/* every action of the game as a way to GP at the start of plan p (kko's state): all skills, all variants that are there, the best gear; coins, sales, what it uses up (in GP or time) apart. Also what is locked and by what.
   TOP= ONLY=<name part> FIGHTS=1: fights too */
module.exports = ({ P, p, T, out, H }) => {
  const st = p.snap[0][1], sh = i => T.items[i].split(':').pop(), pr = P.prices(st), L = [], u = ['gp', 0, 1], only = process.env.ONLY && new RegExp(process.env.ONLY, 'i')
  const lv = x => { let l = 1; while (l < 120 && P.X(l + 1) <= x + 1e-9) l++; return l }
  const from = P.src_ && P.src_.item; P.src(st, 'gp'); const E = P.earners(st), best = new Map(E.map(z => [z[0].key, z]))
  const REQ = r => { const [t, i, x] = r; return t === 0 ? T.skills[i].split(':')[1] + ' ' + lv(x) : t === 1 ? 'mastery ' + (T.mids[i] || i) : t === 2 ? sh(i) + ' x' + x : t === 3 ? 'mark ' + i : t === 4 ? 'own ' + (T.boosts[i].key) : t === 5 ? 'masteries' : 'never/' + t }
  const seen = new Set(); for (const q of P.keys) {
    const a = P.tier(st, q); if (a.kind === 'combat' || a.kind === 'altmagic' || only && !only.test(a.key)) continue; if (seen.has(a.key)) continue; seen.add(a.key); const miss = a.reqs.filter(z => z[0] === 9 || !P.has(st, z)), z = best.get(a.key), c = z ? z[3] : 0
    let gear, r; try { gear = P.gearFor(st, a, c, u); r = P.rec(st, a, c, gear) } catch (e) { out(a.key, 'ERR', e.message); continue } if (!r) continue
    let sales = 0, cost = 0; const it = []; for (let n = 0; n < r.n; n++) if (r.iq[n]) { const i = r.it[n], v = r.iq[n] * 3600 * pr[i]; if (r.iq[n] > 0) { sales += v; it.push([i, r.iq[n] * 3600, v]) } else cost += -r.iq[n] * 3600 * (P.unit(i) * 0 + 1) * 0 }
    L.push({ a, c, r, gear, sales, coins: r.gp * 3600, net: z ? 3600 / z[1] : NaN, it, miss })
  }
  const near = z => !z.miss.length || process.env.ALL || z.miss.every(q => q[0] === 0 ? q[2] <= P.X(Math.min(99, lv(st.xp[q[1]]) + 12)) : q[0] !== 9); const L2 = L.filter(near); L.length = 0; L.push(...L2); L.sort((x, y) => (y.sales + y.coins) - (x.sales + x.coins)); let n = 0
  out('gross = coins + goods at shop price, net = after what it uses up (only for what is unlocked)')
  for (const z of L) { if (n++ >= +(process.env.TOP || 40)) break
    out(((z.sales + z.coins) / 1000).toFixed(0).padStart(5) + 'k', 'net', isNaN(z.net) ? '   -' : (z.net / 1000).toFixed(0).padStart(4) + 'k', z.a.key.replace(/melvor\w:/g, '').padEnd(28).slice(0, 28), T.skills[z.a.skill].split(':')[1].slice(0, 9).padEnd(9), 'coins', (z.coins / 1000).toFixed(0) + 'k', 'goods', (z.sales / 1000).toFixed(0) + 'k', z.c ? 'with ' + z.a.combos[z.c].name : '', z.miss.length ? 'LOCKED: ' + z.miss.map(REQ).join(', ') : '', '|', z.it.sort((x, y) => y[2] - x[2]).slice(0, 4).map(([i, q, v]) => sh(i) + ' ' + (q >= 10 ? q.toFixed(0) : q.toPrecision(2)) + 'x' + pr[i]).join(', '), (z.a.inp || []).length ? '| uses ' + z.a.inp.map(y => sh(y[0]) + 'x' + y[1]).join(',') : '') }
}

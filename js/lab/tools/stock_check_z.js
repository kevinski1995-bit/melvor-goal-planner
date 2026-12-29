'use strict'
/* What a player had before a block for money must still be there after it. Plays stored plans and looks at every block: node js/stock_check.js [part/parts] [goals]      (PLANS = folder)
   1. a block for money, and one that gathers for it, takes nothing of an item that can still be used but what such blocks have brought before
   2. what is sold was made by a block for money, or by one that sells what it makes beyond the pieces that stay (z), or is more than anything in the game can still use
   3. the last piece of equipment with a bonus and of the rare finds stays
   4. what is sold to be collected again later (`anew`) is not one of these, and can be collected again as quickly as the goal allows */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), D = process.env.PLANS || path.join(__dirname, '../runs/plans'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T); T.play = true      // (only played, nothing is searched)
const [i, n] = (process.argv[2] || '0/1').split('/').map(Number), only = process.argv[3] ? new Set(process.argv[3].split(',')) : null; let ok = 0, bad = 0, sales = 0, blocks = 0, fresh = 0
for (const [z, f] of fs.readdirSync(D).filter(f => f.endsWith('.json')).sort().entries()) {
  if (z % n !== i || only && !only.has(f.slice(0, -5))) continue; const d = JSON.parse(fs.readFileSync(path.join(D, f))); if (!d.genes || !T.goals[d.goal]) continue
  const P = new Search(T, T.goals[d.goal], 1), p = P.plan(d.genes.map(x => C.from(x))), no = []; try { P.simulate(p) } catch (e) { console.log(d.goal, 'does not play:', e.kind || e.message); bad++; continue }
  /* own books, from what each block has changed: A = there for other reasons, M = gathered or made for money, S = made for sale. What is left of M may be sold, too: it was gathered for money */
  const N = P.nI, M = new Float64Array(N), S = new Float64Array(N)
  const loot = T.goals[d.goal].loot ?? 1800; p.genes.forEach((g, k) => {
    const a = p.snap[k][1].items, b = p.snap[k + 1][1].items; if (g.k === 'anew') { const j = g.i, h = Math.min(a[j], P.enough[j]); fresh++; if (h > 1e-9 && (!(T.again[j] > 0) || h * T.again[j] > loot * 1.001 || P.place[j] >= 0 && !P.stack[j] || P.prize[j] || P.firms().has(j))) no.push(`${k} sells ${h.toFixed(1)} ${T.items[j]} to collect it again: ${(h * T.again[j]).toFixed(0)} s`) }
    const earn = g.k === 'do' && P.earns(g.u), money = earn || g.h === 1 || g.s === 1, sold = new Map(); for (const e of p.logs[k]) if (e[0] === 'sell') { sold.set(e[1], (sold.get(e[1]) || 0) + e[2]); sales++ } if (money) blocks++
    for (let j = 0; j < N; j++) {
      const s = sold.get(j) || 0, q = b[j] - a[j] + s, inf = P.enough[j] === Infinity, tol = 1e-3 + 1e-6 * a[j]; if (!q && !s) continue
      if (s > 0) { const left = a[j] + Math.max(0, q) - s; if (inf && s > S[j] + M[j] + (money ? Math.max(0, q) : 0) + tol) no.push(`${k} sells ${s.toFixed(1)} ${T.items[j]}, made for sale ${S[j].toFixed(1)}, left of what was gathered for it ${M[j].toFixed(1)}`); if (!inf && s > S[j] + M[j] + (money ? Math.max(0, q) : 0) + tol && left < P.enough[j] - tol) no.push(`${k} sells ${s.toFixed(1)} ${T.items[j]}, ${left.toFixed(1)} of ${P.enough[j]} left`); if (left < P.keep[j] - tol && P.keep[j] < 1e17) no.push(`${k} sells the last ${T.items[j]}`) }
      if (money && inf && q < 0 && -q > M[j] + S[j] + tol) no.push(`${k} ${JSON.stringify(C.to(g)).slice(0, 60)} takes ${(-q).toFixed(1)} ${T.items[j]}, ${(M[j] + S[j]).toFixed(1)} are for it`)
      if (earn || g.s) S[j] += Math.max(0, q); else if (g.z && g.z.a === g.a && inf && P.wared()[j]) { const w = g.z.l.find(w => w[0] === j); S[j] += Math.max(0, q - (w ? w[1] : 0)) } else if (money) M[j] += Math.max(0, q); const m0 = Math.max(0, s - S[j]); S[j] = Math.max(0, S[j] - s); M[j] = Math.max(0, M[j] - m0); if (q < 0 && money) { const m = Math.min(M[j], -q); M[j] -= m; S[j] = Math.max(0, S[j] + q + m) } S[j] = Math.min(S[j], b[j]); M[j] = Math.min(M[j], b[j] - S[j])
    }
  }); if (no.length) { bad++; console.log(d.goal, no.length, no.slice(0, 3).join(' | ').slice(0, 300)) } else ok++
}
console.log(`${ok} plans keep the stock, ${bad} do not (${blocks} blocks for money, ${sales} sales, ${fresh} kinds collected again)`)

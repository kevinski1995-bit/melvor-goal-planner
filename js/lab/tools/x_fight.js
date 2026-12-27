'use strict'
/* all fights at the blocks AT=k,k in the style of the block (or ST=Slash): XP an hour in the skill of the style, Slayer XP, GP; tasks as well */
module.exports = ({ P, p, T, out, nm, H, f }) => {
  const sh = s => String(s).replace(/melvor[A-Z]\w*:/g, ''), S = p.snap
  for (const k of process.env.AT.split(',').map(Number)) {
    const st = P.copy(S[k][1]), x = p.genes[k], L = [], why = {}, a0 = x.a && x.a !== 'AGI' ? P.act(x.a) : null; if (P.look) P.look(p, k); const style = process.env.ST || (a0 ? sh(a0.key).split(':').pop() : 'Slash')
    out('at', k, (S[k][0] / H).toFixed(2), 'h', nm(x).slice(0, 90), 'levels', ['Attack', 'Strength', 'Defence', 'Hitpoints', 'Ranged', 'Magic', 'Prayer', 'Slayer'].map(n => { const i = T.skills.findIndex(z => sh(z) === n); return n.slice(0, 3) + ' ' + P.level(st.xp[i]) }).join(' '))
    const sl = T.skills.findIndex(z => sh(z) === 'Slayer')
    for (const b of T.acts) { if (b.kind !== 'combat' || !T.tiers[b.key]) continue; const nk = sh(b.key); if (nk.split(':').pop() !== style) continue; const a = P.tier(st, b.key); if (a.reqs && a.reqs.some(r => !P.has(st, r))) continue
      for (const c of [0, ...(x.c && a0 && a.combos && a.combos.length > 1 ? [a.combos.findIndex(z => z.name === a0.combos[x.c].name)].filter(z => z > 0) : [])]) { let r; try { const v = P.fight(st, a, undefined, undefined, undefined, null, c); if (typeof v === "string" || !v) { why[v] = (why[v] || 0) + 1; continue } r = v } catch (e) { continue }
        const xp = r.xps || r.xp, one = s => { if (r.xl) { let t = 0; for (const [i, q] of r.xl) if (i === s) t += q; return t } return 0 }; L.push([nk, c, r]) } }
    if (process.env.RAW && L.length) { const [n, c, r] = L[0]; out('   keys', Object.keys(r).join(' '), JSON.stringify(r).slice(0, 700)) }
    out('  ', L.length, 'fights possible', JSON.stringify(why).slice(0, 200))
  }
}

s=open('/tmp/m17/pmc142.py').read(); end="open(p,'w').write(s); print('ok')"; assert s.count(end)==1
new=r'''
# (143) a shipped plan for a mixture of goals like these (T.firsts.mixes: { for: [[thing, amount], ..], genes }): made to fit first of all, and once beside a plan that runs already
r("/* shipped plans that fit: exact ones, else the next higher and lower level */","""/* the shipped plan for a mixture of goals that comes closest to these ones: all its levels and pools have to be asked for, and most of its things. What nobody asks for falls away. null: there is none */
const mixture = goals => {
  const F = T.firsts && T.firsts.mixes; if (!F || goals.length < 2) return null; const want = new Map(goals.map(g => g.t === 'item' ? [g.item, g.qty] : g.t === 'level' ? ['skill:' + g.skill, T.xpt[g.level - 1]] : g.t === 'xp' ? ['skill:' + g.skill, g.xp] : g.t === 'pool' ? ['pool:' + g.skill, g.xp] : ['', 0])); let b = null, most = 0
  for (const z of F) { let n = 0, ok = true; for (const [x, q] of z.for) { const w = want.get(x); if (w > 0.7 * q && w < 1.5 * q) n++; else if (/^(skill|pool):/.test(x)) ok = false } if (ok && n >= 0.6 * z.for.length && n >= 0.6 * goals.length && n > most) { most = n; b = z.genes } } return b
}
/* shipped plans that fit: exact ones, else the next higher and lower level */""")
r("let milled = null      //","const mixed = new Set()      // for which goals that was tried\nlet milled = null      //")
r("if (m.alt) take(tried(m.alt)); const old = !!best\n","""if (m.alt) take(tried(m.alt)); const mix = Object.values(m.state.xp).filter(x => x > P.X(30)).length > 4 ? mixture(m.goals) : null, blend = () => { mixed.add(JSON.stringify(m.goals)); try { let p = tried(mix); if (!p) return; const n = p.genes.length / 200; p = P.excess(p, n); p = P.vend(p, n); if (P.forgo) p = P.forgo(p, n).p || p; take(p) } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] mixture', e && e.stack || e) } }; if (mix && !best) blend(); const old = !!best
""")
r("    const firsts = g => { const F = T.firsts || {}, G =","    if (mix && old && !torn && !mixed.has(JSON.stringify(m.goals))) { const was = best; blend(); if (best !== was) { long = best.genes.length > 450; post('better'); await pause(); if (me !== run) return } }\n    const firsts = g => { const F = T.firsts || {}, G =")
'''
open('/tmp/m17/pmc143.py','w').write(s.replace(end,new+end)); print('ok')

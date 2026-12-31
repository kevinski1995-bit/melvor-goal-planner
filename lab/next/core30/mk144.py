#!/usr/bin/env python3
"""mk144.py: pmc143.py -> pmc144.py: several mixtures for the same goals (made from different running games: each is tried, the one that fits best counts), mixtures also for goals of all skills (`all:99`, `all:99m`), and only with the farm where the plan was made with it (`farm: 1`).
The plan that is shown names only potions and tablets that are there (honest, p83a)"""
s=open('/tmp/m17/pmc143.py').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("/* the shipped plan for a mixture of goals that comes closest to these ones: all its levels and pools have to be asked for, and most of its things. What nobody asks for falls away. null: there is none */\nconst mixture = goals => {","/* the shipped plans for a mixture of goals like these ones, the closest first: all their levels and pools have to be asked for, and most of their things. What nobody asks for falls away. farm: 1 = made with herbs from the plots, only for players with SEMI Auto Farming */\nconst mixture = (goals, farm) => {")
r("if (!F || goals.length < 2) return null; const want = new Map(goals.map(g => g.t === 'item'","if (!F || goals.length < 2 && goals[0].t !== 'all') return []; const want = new Map(goals.map(g => g.t === 'all' ? ['all:' + g.level + (g.mastery ? 'm' : ''), 1] : g.t === 'item'")
r("['', 0])); let b = null, most = 0\n  for (const z of F) { let n = 0, ok = true;","['', 0])), l = []\n  for (const z of F) { if (z.farm && !farm) continue; let n = 0, ok = true;")
r("else if (/^(skill|pool):/.test(x)) ok = false","else if (/^(skill|pool|all):/.test(x)) ok = false")
r("&& n >= 0.6 * goals.length && n > most) { most = n; b = z.genes } } return b","&& n >= 0.6 * goals.length) l.push([n, z.genes]) } return l.sort((a, b) => b[0] - a[0]).map(z => z[1])")
r("const mix = Object.values(m.state.xp).filter(x => x > P.X(30)).length > 4 ? mixture(m.goals) : null, blend = () => { mixed.add(JSON.stringify(m.goals)); try { let p = tried(mix);","const aims = JSON.stringify(m.goals), mixs = Object.values(m.state.xp).filter(x => x > P.X(30)).length > 4 ? mixture(m.goals, m.state.farm && m.state.farm.on) : [], blend = g => { try { let p = tried(g);")
r("console.warn('[Goal Planner] mixture', e && e.stack || e) } }; if (mix && !best) blend(); const old = !!best","console.warn('[Goal Planner] mixture', e && e.stack || e) } }; let begun = false; if (mixs.length && !best) { begun = true; mixed.add(aims); blend(mixs.shift()) } const old = !!best")
r("    if (mix && old && !torn && !mixed.has(JSON.stringify(m.goals))) { const was = best; blend(); if (best !== was) { long = best.genes.length > 450; post('better'); await pause(); if (me !== run) return } }\\n","    if (mixs.length && old && !torn && (begun || !mixed.has(aims))) { mixed.add(aims); for (const g of mixs) { const was = best; blend(g); if (best !== was) { long = best.genes.length > 450; post('better') } await pause(); if (me !== run) return } }\\n")
r("open(p,'w').write(s); print('ok')","r(\"const led = P.led; if (stage === 'better' && best.T > sent * 0.9995\",\"if (P.honest) try { best = P.honest(best) } catch (e) { console.warn('[Goal Planner] honest', e && e.stack || e) } const led = P.led; if (stage === 'better' && best.T > sent * 0.9995\")\nopen(p,'w').write(s); print('ok')")
open('/tmp/m17/pmc144.py','w').write(s); print('ok')

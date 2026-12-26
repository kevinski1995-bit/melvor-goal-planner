s=open('/tmp/m17/pmc96.py').read(); tail="open(p,'w').write(s); print('ok')"; assert s.count(tail)==1
i=s.index("# pmc96:"); j=s.index(tail)
new=r'''# pmc96/97: kills of a monster that is only met in a dungeon (also in the mist or in the event): the stored plans for so many clears of it are the beginnings, their last clears go on until the kills are there
r("{ withOwn, withKills } = require('./own.js')", "{ withOwn, withKills, real } = require('./own.js')")
r("monsters: Object.keys(T.mon), fights: [...new Set([...T.acts.filter(a => a.kind === 'combat' && T.mon[a.mon] && a.dung === undefined).map(a => a.mon), ...Object.values(T.dung).flatMap(d => d.mons.map(z => z[0]))])]", "monsters: [...new Set([...Object.keys(T.mon), ...Object.keys(T.mon).map(real)])], fights: [...new Set([...T.acts.filter(a => a.kind === 'combat' && T.mon[a.mon] && a.dung === undefined).map(a => a.mon), ...Object.values(T.dung).flatMap(d => d.mons.map(z => z[0]))].flatMap(x => [x, real(x)]))]")
r("/* shipped plans that fit: exact ones, else the next higher and lower level */\n", """/* a monster that is only met in dungeons: [the stored plan for clears of it, kills for every clear] */
const lair = g => {
  const w = g.monster; if (w.includes('@') || T.acts.some(a => a.kind === 'combat' && a.dung === undefined && real(a.mon) === w)) return null; let r = null
  for (const d of T.dung) { const n = d.mons.reduce((q, [x, k]) => q + (real(x) === w ? k : 0), 0), p = 'dung_' + d.id.split(':')[1], q = p.split('/')[0]; if (n > 0 && seeds[p]) return [p, n]; if (n > 0 && seeds[q]) r = [q, (r ? r[1] : 0) + n] } return r
}
/* the stored plans for several things at once (tasks of the town) that these goals ask for, the biggest first: [[plan, numbers of the goals], ..] */
const several = goals => {
  const F = T.firsts && T.firsts.tasks; if (!F || goals.length < 2) return []; const out = [], used = new Set(), want = goals.map(g => { if (g.t === 'item') return [g.item, g.qty]; if (g.t === 'dungeon') return ['dung_' + g.dungeon.split(':')[1], g.qty || 1]; if (g.t === 'xp' || g.t === 'level') return ['skill:' + g.skill, g.t === 'xp' ? g.xp : T.xpt[g.level - 1]]; const z = g.t === 'kills' && lair(g); return z ? [z[0], Math.ceil(g.qty / z[1] - 1e-9)] : null })
  for (const [k, l] of Object.entries(F).sort((a, b) => b[1].length - a[1].length)) { if (!seeds[k] || l.length > goals.length) continue; const at = l.map(([x, q]) => want.findIndex((w, i) => w && !used.has(i) && w[0] === x && w[1] > 0.7 * q && w[1] < 1.5 * q)); if (at.every(i => i >= 0) && new Set(at).size === l.length) { for (const i of at) used.add(i); out.push([k, at]) } } return out
}
/* shipped plans that fit: exact ones, else the next higher and lower level */
""")
r("else if (g.t === 'item') s = ['item_' + g.item.split(':')[1], null];", "else if (g.t === 'item') { const x = g.item.split(':')[1], [a, b] = g.qty > 1 ? near('many_' + x + '_', g.qty) : [null, null], up = a && +a.slice(a.lastIndexOf('_') + 1) <= 4 * g.qty ? a : null; s = [up || (b ? null : 'item_' + x), b || (up ? 'item_' + x : null)] } else if (g.t === 'kills') { const z = lair(g); if (z) { const n = Math.ceil(g.qty / z[1] - 1e-9); s = n > 1 ? near(z[0] + '_', n) : [z[0], null]; if (!s[1] && n > 1) s[1] = z[0] } }")
r("const seedGenes = goals => seedKeys(goals).map(l => l.flatMap(k => seeds[k]))", """const seedGenes = goals => seedKeys(goals).map(l => l.flatMap(k => {
  let x = seeds[k]; for (const g of goals) if (g.t === 'kills' && /^dung_/.test(k)) { const z = lair(g), i = z && k.startsWith(z[0]) ? x.findLastIndex(y => y[0] === 'do' && y[3] && y[3][0] === 'have' && String(y[3][1]).startsWith('cleared:')) : -1; if (i >= 0) { x = x.slice(); x[i] = x[i].slice(); x[i][3] = ['have', 'kills:' + g.monster, g.qty] } }
  return x
}))""")
# pmc97: a stored plan for some of the goals at once with the plans of the others behind it runs with the others in the race; single goals stop where the amount is there
r("covers = (() => { if (m.goals.length < 4 || old && !torn) return []; const S", "covers = (() => { if (old && !torn) return []; const T0 = several(m.goals), at = new Set(T0.flatMap(z => z[1])), task = T0.length ? [{ n: 0, l: [...T0.flatMap(z => seeds[z[0]]), ...m.goals.flatMap((_, i) => at.has(i) ? [] : heads[i])] }] : []; if (m.goals.length < 4) return task; const S")
r("[] : heads[i])] }) } return out })(), some = ", "[] : heads[i])] }) } return [...task, ...out] })(), some = ")
r("[...seedGenes(m.goals), ...firsts(m.goals[0])]).filter(l => l.length)", "[...seedGenes(m.goals).map(l => capped(l, m.goals[0])), ...firsts(m.goals[0])]).filter(l => l.length)")
'''
s=s[:i]+new+s[j:]
open('/tmp/m17/pmc97.py','w').write(s); print('written',len(s))

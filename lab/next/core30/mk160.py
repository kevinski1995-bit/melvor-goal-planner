s=open('/tmp/m17/pmc159.py').read(); i=s.index("open(p,'w').write(s); print('ok')")
add='''# (160) `mixture` written anew: a long goal that a stored plan does not have (over 250 steps, e.g. an event) comes with its own stored plan, right after it
_i=s.index('const suit = '); _j=s.index('\\n}',s.index('const mixture = ',_i))+2
_c=s.rfind('/* the shipped plans for a mixture of goals like these ones',0,_i); assert 0<_i-_c<700
s=s[:_c]+r"""/* the name that a mixture has for a goal, and its amount */
const named = g => g.t === 'all' ? ['all:' + g.level + (g.mastery ? 'm' : ''), 1] : g.t === 'item' ? [g.item, g.qty] : g.t === 'level' ? ['skill:' + g.skill, T.xpt[g.level - 1]] : g.t === 'xp' ? ['skill:' + g.skill, g.xp] : g.t === 'pool' ? ['pool:' + g.skill, g.xp] : g.t === 'dungeon' ? ['dungeon:' + g.dungeon, g.qty] : ['', 0]
/* a stored plan for another level: training to the plan's level ends at the wanted one, for a lower one so does whatever goes beyond it */
const suit = (genes, of) => { const w = x => { if (!Array.isArray(x)) return x; if (x[0] === 'xp' && typeof x[1] === 'string' && x[2] > 0) { const [a, b] = of(x[1]); if (a > 0 && b > 0 && (b < a - 2 ? x[2] > b : b > a + 2 && Math.abs(x[2] - a) < 2)) return [x[0], x[1], b, ...x.slice(3)] } return x.map(w) }; return w(genes) }
/* the shipped plans for a mixture of goals like these ones, the closest first: all their levels, pools and dungeons have to be asked for, and most of their things. What nobody asks for falls away. farm: 1 = made with herbs from the plots, only for players with SEMI Auto Farming. A goal of all skills outweighs every other one: only plans with it count then, and without one for exactly this level the start is one of the next lower level, then one of the next higher */
const mixture = (goals, farm) => {
  const F = (T.firsts && T.firsts.mixes || []).filter(z => farm || !z.farm), X = L => T.xpt[L - 1], l = []; if (!F.length || goals.length < 2 && goals[0].t !== 'all' && !farm) return []
  const top = goals.filter(g => g.t === 'all').sort((a, b) => (b.mastery ? 1 : 0) - (a.mastery ? 1 : 0) || b.level - a.level)[0]; if (top) goals = goals.filter(g => g.t !== 'all' || g === top)
  const want = new Map(goals.map(named)), count = z => { let n = 0; for (const [x, q] of z.for) { const w = want.get(x); if (/^skill:/.test(x) ? w > 0.6 * q && w < 1.7 * q : w > 0.7 * q && w < 1.5 * q) n++; else if (/^(skill|pool|all|dungeon):/.test(x)) return 0 } return n >= 0.6 * z.for.length ? n : 0 }
  const fit = z => suit(z.genes, s => [(z.for.find(x => x[0] === 'skill:' + s) || [])[1], want.get('skill:' + s)])
  for (const z of F) { const n = top && !z.for.some(x => x[0].startsWith('all:')) ? 0 : count(z); if (n && (top || n >= 0.6 * goals.length)) l.push({ n, genes: fit(z), farm: !!z.farm, has: new Set(z.for.map(x => x[0])) }) }
  if (!l.length && top && !top.mastery && farm) { const near = F.filter(z => z.farm && z.for.length === 1 && /^all:\\d+$/.test(z.for[0][0])).map(z => [+z.for[0][0].slice(4), z.genes]), low = Math.max(...near.map(z => z[0]).filter(L => L < top.level && X(top.level) < 1.7 * X(L))), up = Math.min(...near.map(z => z[0]).filter(L => L > top.level && X(L) < 1.7 * X(top.level))); for (const L of [low, up]) { const z = near.find(z => z[0] === L); if (z) l.push({ n: -L, genes: suit(z[1], () => [X(L), X(top.level)]), farm: true, has: new Set([named(top)[0]]) }) } }
  const own = l.some(z => z.farm), more = z => goals.flatMap(g => { const [k, q] = named(g); if (z.has.has(k) || top && /^(level|xp)$/.test(g.t) && q <= X(top.level)) return []; const y = F.filter(y => y.for.length === 1 && count(y) && y.for[0][0] === k).sort((a, b) => (b.farm || 0) - (a.farm || 0))[0], o = y ? fit(y) : seedGenes([g])[0] || []; return o.length > 250 ? o : [] })
  return l.filter(z => !own || z.farm).sort((a, b) => b.n - a.n).map(z => ORDER)
}"""+s[_j:]
'''
import sys
o=sys.argv[1]; add=add.replace('ORDER',{'after':'[...z.genes, ...more(z)]','before':'[...more(z), ...z.genes]'}[o])
open(sys.argv[2],'w').write(s[:i]+add+s[i:])

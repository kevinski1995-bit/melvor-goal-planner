s=open('/tmp/m17/pmc159.py').read(); i=s.index("open(p,'w').write(s); print('ok')")
add='''# (160) `mixture` written anew: a long goal that a stored plan does not have (over 250 steps, e.g. an event) comes with its own stored plan, right after it; (161) two mixtures one after the other when the second takes long too (mixes[..].secs)
_i=s.index('const suit = '); _j=s.index('\\n}',s.index('const mixture = ',_i))+2
_c=s.rfind('/* the shipped plans for a mixture of goals like these ones',0,_i); assert 0<_i-_c<700
s=s[:_c]+r"""/* the name that a mixture has for a goal, and its amount */
const named = g => g.t === 'all' ? ['all:' + g.level + (g.mastery ? 'm' : ''), 1] : g.t === 'item' ? [g.item, g.qty] : g.t === 'level' ? ['skill:' + g.skill, T.xpt[g.level - 1]] : g.t === 'xp' ? ['skill:' + g.skill, g.xp] : g.t === 'pool' ? ['pool:' + g.skill, g.xp] : g.t === 'dungeon' ? ['dungeon:' + g.dungeon, g.qty] : ['', 0]
/* a stored plan for another level: training to the plan's level ends at the wanted one, for a lower one so does whatever goes beyond it */
const suit = (genes, of) => { const w = x => { if (!Array.isArray(x)) return x; if (x[0] === 'xp' && typeof x[1] === 'string' && x[2] > 0) { const [a, b] = of(x[1]); if (a > 0 && b > 0 && (b < a - 2 ? x[2] > b : b > a + 2 && Math.abs(x[2] - a) < 2)) return [x[0], x[1], b, ...x.slice(3)] } return x.map(w) }; return w(genes) }
/* the shipped plans for a mixture of goals like these ones, the closest first: all their levels, pools and dungeons have to be asked for, and most of their things. What nobody asks for falls away. farm: 1 = made with herbs from the plots: first of all for players with SEMI Auto Farming, for others when there is nothing else (never for Herblore: their herbs have no end). A goal of all skills outweighs every other one: only plans with it count then, and without one for exactly this level the start is one of the next lower level, then one of the next higher */
const mixture = (goals, farm) => {
  const F = (T.firsts && T.firsts.mixes || []).filter(z => farm || !z.farm || !z.for.some(x => x[0] === 'skill:melvorD:Herblore')), X = L => T.xpt[L - 1], mine = z => !!z.farm === !!farm, l = []; if (!F.length || goals.length < 2 && !farm) return []
  const top = goals.filter(g => g.t === 'all').sort((a, b) => (b.mastery ? 1 : 0) - (a.mastery ? 1 : 0) || b.level - a.level)[0]; if (top) goals = goals.filter(g => g.t !== 'all' || g === top)
  const want = new Map(goals.map(named)), hit = (x, q) => { const w = want.get(x); return /^skill:/.test(x) ? w > 0.6 * q && w < 1.7 * q : w > 0.7 * q && w < 1.5 * q }, count = z => { let n = 0; for (const [x, q] of z.for) if (hit(x, q)) n++; else if (/^(skill|pool|all|dungeon):/.test(x)) return 0; return n >= 0.6 * z.for.length ? n : 0 }
  const far = z => z.for.reduce((s, [x, q]) => s + (hit(x, q) ? Math.abs(Math.log(want.get(x) / q)) : 0), 0), fit = z => suit(z.genes, s => [(z.for.find(x => x[0] === 'skill:' + s) || [])[1], want.get('skill:' + s)])
  for (const z of F) { const n = top && !z.for.some(x => x[0].startsWith('all:')) ? 0 : count(z); if (n && (top || n >= 0.6 * goals.length)) l.push({ n, far: far(z), genes: fit(z), secs: z.secs, farm: !!z.farm, has: new Set(z.for.map(x => x[0])) }) }
  if (!l.length && top && !top.mastery) { const near = F.filter(z => z.farm && z.for.length === 1 && /^all:\\d+$/.test(z.for[0][0])).map(z => [+z.for[0][0].slice(4), z]), low = Math.max(...near.map(z => z[0]).filter(L => L < top.level && X(top.level) < 1.7 * X(L))), up = Math.min(...near.map(z => z[0]).filter(L => L > top.level && X(L) < 1.7 * X(top.level))); for (const L of [low, up]) { const z = near.find(z => z[0] === L); if (z) l.push({ n: -L, far: 0, genes: suit(z[1].genes, () => [X(L), X(top.level)]), secs: z[1].secs, farm: true, has: new Set([named(top)[0]]) }) } }
  /* the goals that a plan does not have: stored plans of their own that take more than PART of its time are put beside it (before a plan for all skills, what they train is done then; for every other such plan behind it), and the plan of a single goal of over 250 steps comes last. Whatever is smaller the repair finds better places for */
  const own = l.some(mine), whole = (z, k) => {
    let left = goals.map(g => [g, ...named(g)]).filter(([g, x, q]) => !z.has.has(x) && !(top && /^(level|xp)$/.test(g.t) && q <= X(top.level))); const parts = [z]
    for (; ;) { const N = new Set(left.map(y => y[1])), c = F.map(y => [y.for.filter(([x, q]) => N.has(x) && hit(x, q)).length, y]).filter(([n, y]) => n && n >= 0.6 * y.for.length && count(y)).sort((a, b) => b[0] - a[0] || mine(b[1]) - mine(a[1]) || far(a[1]) - far(b[1])); if (!c.length) break; const e = c.filter(y => y[0] === c[0][0] && mine(y[1]) === mine(c[0][1])), y = e[k % e.length][1], has = new Set(y.for.map(x => x[0])); left = left.filter(x => !has.has(x[1])); if (y.secs > PART * z.secs) parts.push({ genes: fit(y), secs: y.secs }) }
    return [...(top && k % 2 === 0 ? parts.reverse() : parts).flatMap(y => y.genes), ...left.map(y => seedGenes([y[0]])[0] || []).filter(o => o.length > 250).flat()]
  }
  const all = l.filter(z => !own || mine(z)).sort((a, b) => b.n - a.n || a.far - b.far), n = goals.length, best = all.filter(z => z.n >= n); return (best.length ? best : all).slice(0, 4).map(whole)
}"""+s[_j:]
'''
import sys
o=sys.argv[1]; add=add.replace('PART',o)
open(sys.argv[2],'w').write(s[:i]+add+s[i:])

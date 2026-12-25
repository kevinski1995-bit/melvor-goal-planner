# p25c.py <js dir>: herbs that obstacles cost are free like those of potions (rule of the user: herbs come from Farming, which is not planned): out of `cost` into a property of their own
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('extend3.js',[("  chests(T)\n","  chests(T); grown(T)\n",1),("module.exports = { chests, fights }","""/* herbs that something costs: they come from Farming, which is not planned, so they are free here like those of the potions (engine/model.py). What they are stays with the entry, whoever plays the plan needs them */
const grown = T => { const herb = z => /_Herb$/.test(T.items[z[0]]); for (const b of T.boosts) { const l = b.cost.filter(herb); if (l.length) { b.herbs = [...(b.herbs || []), ...l]; b.cost = b.cost.filter(z => !herb(z)) } } }
module.exports = { chests, fights, grown }""",1)])
edit('core.js',[("    return { gp: Math.floor(b.gp * (1 + m / 100)), cost: b.cost.map(([j, q]) => [j, Math.floor(q * (1 + (j === T.coins ? m : i) / 100))]).filter(z => z[1] > 0) }","    const less = l => l.map(([j, q]) => [j, Math.floor(q * (1 + (j === T.coins ? m : i) / 100))]).filter(z => z[1] > 0); return { gp: Math.floor(b.gp * (1 + m / 100)), cost: less(b.cost), ...b.herbs && { herbs: less(b.herbs) } }",1)])
edit('skill_check.js',[("...c.cost.map(([i, q]) => [i === T.coins ? 'coins' : T.items[i], q])]), y = say(","...[...c.cost, ...(c.herbs || [])].map(([i, q]) => [i === T.coins ? 'coins' : T.items[i], q])]), y = say(",1)])
edit('excess.js',[('let p = P.plan(from(d.genes)); if (!P.repair(p, Infinity, 0, 0)) {','let p = P.plan(from(d.genes)); if (!P.repair(p, Infinity, 0, 0) && !P.repair(p = P.plan(from(d.genes)), Infinity, 0, 60)) {',1)])

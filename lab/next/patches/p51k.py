# p51k: a piece that needs a level the fight does not have yet is compared with the outfit without it at that same level (what the level brings by itself is no gain of the piece)
import sys
d=sys.argv[1]; f=d+'/search.js'; s=open(f).read()
a="const z = val([...eq, n].sort((x, y) => x - y), up || lv); if (z > v * 1.001) add('i' + e.i, { i: e.i }, k, D * (1 - v / z)); else if (no && !up) no.add(n) } return"
assert s.count(a)==1
b="const z = val([...eq, n].sort((x, y) => x - y), up || lv); let w = v; if (up) { const u = up.join(); w = ups.get(u); if (w === undefined) ups.set(u, w = val(eq, up)) } if (z > w * 1.001) add('i' + e.i, { i: e.i }, k, D * (1 - w / z)); else if (no && !up) no.add(n) } return"
s=s.replace(a,b)
a="for (let n = 0; n < T.eq.length; n++) { const e = T.eq[n]; if (has.has(n) || no && no.has(n)"
assert s.count(a)==1
s=s.replace(a,"const ups = new Map(); "+a); open(f,'w').write(s)

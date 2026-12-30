# p67d.py <js folder> (after p67c): do gloves pay in a step for money that goes on without missing tablets and potions (e)? Asked for what it really plays, not for tablets that are not even unlocked
import sys
d=sys.argv[1]
def patch(n,l):
    f=d+'/'+n; s=open(f).read()
    for a,b in l:
        assert s.count(a)==1,(n,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
patch('planner.js',[
("if (!c || !c.gl) return true; const j = this.ungloved(a, x.c || 0); if (j < 0) return true","if (!c || !c.gl) return true; let c0 = x.c || 0; if (x.e) { c0 = this.what(st, a, c0, new Set(), x.u); if (!a.combos[c0].gl) return true } const j = this.ungloved(a, c0); if (j < 0) return true      // (with e: what it really wears and uses at its start)"),
("return [f, q] }, p = net(x.c || 0), q = net(j)","return [f, q] }, p = net(c0), q = net(j)"),
("wasteful(st, a, c, u) { const z = a.combos && a.combos[c];","wasteful(st, a, c, u, e) { const z = a.combos && a.combos[c];"),
("!this.packpays(st, { a: a.key, c, u }, i) }","!this.packpays(st, { a: a.key, c, u, e }, i) }"),
])
patch('search.js',[("this.earns(x.u) ? this.wasteful(p.snap[k][1], a, x.c, x.u) ? 1 : 2 : 0]","this.earns(x.u) ? this.wasteful(p.snap[k][1], a, x.c, x.u, x.e) ? 1 : 2 : 0]")])
print('ok')

# p61c: on js61b. A piece of Herblore training that brings money stays a piece of that training: as a step that ends with GP it could grow into a way to money of its own (p61a: potions of the free herbs are none)
import sys
d = sys.argv[1]
def ed(f, l):
    p = d + '/' + f; s = open(p).read()
    for a, b in l:
        n = s.count(a)
        if n != 1: print('ANCHOR', f, n, a[:90]); sys.exit(1)
        s = s.replace(a, b)
    open(p, 'w').write(s)
ed('search.js', [("money = own && own.length ? { h: 1 } : null; if (x.u[1] === 1 && !money)", "money = own && own.length || x.u[1] === 1 && x.u.length === 5 && a.skill === this.brewer ? { h: 1 } : null; if (x.u[1] === 1 && !money)")])
ed('spread.js', [("    if (P.funds(B) > P.funds(A) + 1000) l.push([0, { ...x, u: ['gp', 0, P.funds(B)] }])", "    if (P.funds(B) > P.funds(A) + 1000 && P.act(x.a).skill !== P.brewer) l.push([0, { ...x, u: ['gp', 0, P.funds(B)] }])")])

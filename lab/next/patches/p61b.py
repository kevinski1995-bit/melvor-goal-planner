# p61b: on js61a. The tablets, potions and gloves of a piece of training that works for money (trappings, p60q) are seen by that piece also when it ends in another way (settle, timed, and the step as it is shown: fixed in pmc135)
import sys
d = sys.argv[1]
def ed(f, l):
    p = d + '/' + f; s = open(p).read()
    for a, b in l:
        n = s.count(a)
        if n != 1: print('ANCHOR', f, n, a[:90]); sys.exit(1)
        s = s.replace(a, b)
    open(p, 'w').write(s)
ed('planner.js', [
 ("  trappings(g) { if (!g || g.k !== 'do' || !g.c || g.a === 'AGI' || g.u[0] !== 'sec' || g.u[1] !== 1 || g.u.length !== 5) return null; const a",
  "  trappings(g) { if (!g || g.k !== 'do' || !g.c || g.a === 'AGI' || !(g.piece || g.u[0] === 'sec' && g.u[1] === 1 && g.u.length === 5 || g.h === 1 && LEARNS.test(g.u[0]))) return null; const a"),
])
s = open(d + '/planner.js').read(); i = s.index('\nclass '); s = s[:i] + "\nconst LEARNS = /^(xp|mxp|pool|fill|marks)$/      // the ends of a block of training" + s[i:]; open(d + '/planner.js', 'w').write(s)
ed('search.js', [
 ("B = p.snap[k + 1][1]; if (x.u[1] === 1) return this.funds(B) > this.funds(A) + 1 ? { ...x, u: ['gp', 0, this.funds(B)] } : x\n      if (x.u.length > 3 && x.u[3] !== 'sec') { const [t, w] = x.u.slice(3)",
  "B = p.snap[k + 1][1], own = x.u[1] === 1 && this.trappings(x), money = own && own.length ? { h: 1 } : null; if (x.u[1] === 1 && !money) return this.funds(B) > this.funds(A) + 1 ? { ...x, u: ['gp', 0, this.funds(B)] } : x      // (a piece of training with tablets of its own stays one)\n      if (x.u.length > 3 && x.u[3] !== 'sec') { const [t, w] = x.u.slice(3)"),
 ("if (v > 0) return { ...x, u: [t, w, v * (1 - 1e-9)] } }\n",
  "if (v > 0) return { ...x, ...money, u: [t, w, v * (1 - 1e-9)] } } if (money) return x\n"),
])

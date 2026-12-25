# p36f: derby: the first moment of every line is forgo + brush (as in launch), and strive does its list of first jobs right after forgo when the plan is long
import sys
d = sys.argv[1]; s = open(f'{d}/search.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
if 'b' in sys.argv[2]:
    rep("const on = (z, d) => { const t = Date.now(); this.lines = z.S; if (d > 0.1) z.p = this.strive(z.p, d);", "const on = (z, d, first) => { const t = Date.now(); this.lines = z.S; if (d > 0.1) z.p = first ? this.brush(this.forgo(z.p, 0.4 * d, () => {}).p, 0.6 * d) : this.strive(z.p, d);")
    rep("on(z, each - (Date.now() - t) / 1000)\n", "on(z, each - (Date.now() - t) / 1000, true)\n")
if 't' in sys.argv[2]:
    rep("if (S.rest !== false) m = 'forgo'; else if (S.spare !== false", "if (S.rest !== false) m = 'forgo'; else if (S.todo.length && best.genes.length > 100) m = S.todo.shift(); else if (S.spare !== false")
open(f'{d}/search.js', 'w').write(s); print('ok')

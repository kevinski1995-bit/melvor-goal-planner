# p36t: leavings and outfitting as jobs: first of all in derby and launch, among the first jobs of strive (in grind leavings brought nothing: all60 to all99)
import sys
d = sys.argv[1]; s = open(f'{d}/search.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("todo: [...this.stylish() ? ['style'] : [], 'forgo',", "todo: [...this.stylish() ? ['style'] : [], 'left', 'tools', 'forgo',")
rep("J = { anneal: [3, (p, s) => this.anneal(p, s, 0.015)], heat:", "J = { left: [1.5, (p, s) => this.leavings(p, s)], tools: [1.5, (p, s) => this.outfitting(p, s)], anneal: [3, (p, s) => this.anneal(p, s, 0.015)], heat:")
rep("z.p = first ? this.brush(this.forgo(z.p, 0.4 * d, () => {}).p, 0.6 * d) : this.strive(z.p, d);", "z.p = first ? this.brush(this.forgo(this.outfitting(this.leavings(z.p, 0.15 * d), 0.2 * d), 0.25 * d, () => {}).p, 0.4 * d) : this.strive(z.p, d); if (first) z.S.todo = z.S.todo.filter(m => m !== 'left' && m !== 'tools');")
rep("add = (p, z, t) => { if (z) p = this.forgo(p, each, () => {}).p;", "add = (p, z, t) => { if (z && p.T > 18000) { p = this.outfitting(this.leavings(p, 0.5 * each), 0.6 * each); S.todo = S.todo.filter(m => m !== 'left' && m !== 'tools') } if (z) p = this.forgo(p, each, () => {}).p;")
rep("e = S.jobs.get(m), gain = s < was", "e = S.jobs.get(m) || [0, 0], gain = s < was")      # (first jobs that are no regular jobs)
open(f'{d}/search.js', 'w').write(s); print('ok')

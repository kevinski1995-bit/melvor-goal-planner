# p31f.py <js folder>: outrun also uses a stored plan that a new character can play only up to some point (in the mod a dungeon asks for more food than the plan has, with + Masteries 99 at 2300 h): everything before that point is looked at as usual, what comes later stays
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r("const st = this.start_; let p = null; try { this.start_ = this.root(); p = this.plan(genes.map(x => ({ ...x }))); if (!this.plays(p)) return genes; this.span_ = p.T } finally","const st = this.start_; let p = null, far = 0; try { this.start_ = this.root(); p = this.plan(genes.map(x => ({ ...x }))); const ok = this.plays(p); far = p.snap.length - 1; if (!ok && !(p.snap[far][0] > 259200)) return genes; this.span_ = p.snap[far][0] } finally")
r("for (let j = k + 1; j < p.genes.length && p.snap[j][0] <= Math.max(t, 172800); j++) { if (n(j + 1) > n(j) + 0.1 * made) break;","for (let j = k + 1; j < far && p.snap[j][0] <= Math.max(t, 172800); j++) { if (n(j + 1) > n(j) + 0.1 * made) break;")
r("if (x.k !== 'do' || x.u[0] !== 'sec' || x.a === 'AGI' || x.u[3] === 'have' || x.u[3] === 'marks') return [x]; const w = rest(x, k);","if (k >= far || x.k !== 'do' || x.u[0] !== 'sec' || x.a === 'AGI' || x.u[3] === 'have' || x.u[3] === 'marks') return [x]; const w = rest(x, k);")
open(f,'w').write(s)

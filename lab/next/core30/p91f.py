# p91f.py <js folder> (160): `sow` plays every mixture first and polishes only the two shortest of them: until now each one took two seconds of polishing, and a turn ended after four
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("try { if (many) this.slotsBy = many.filter(z => z[2]); for (const keep of [false, true]) for (const [name, l, m, tight, bone] of forms) {", "try { if (many) this.slotsBy = many.filter(z => z[2]); for (const keep of [false, true]) { const ripe = []; for (const [name, l, m, tight, bone] of forms) {")
r("if (t > end - 500) break; if (Math.abs(no.get(id) / p.T - 1) < 0.03) continue;", "if (t > end - (ripe.length ? 2500 : 500)) break; if (Math.abs(no.get(id) / p.T - 1) < 0.03) continue;")
r("for (const x of z.genes) if (x.tl) delete x.tl } z = this.excess(z, 0.6); z = this.forgo(z, 1.2, () => {}).p; if (this.score(z) < this.score(best) - 1e-6) best = z\n    } } finally {", "for (const x of z.genes) if (x.tl) delete x.tl } ripe.push([this.score(z), z])\n    } ripe.sort((a, b) => a[0] - b[0]); for (const [c, q] of ripe.slice(0, 2)) { if (best !== p && (Date.now() > end || c > 1.06 * ripe[0][0])) break; const z = this.forgo(this.excess(q, 0.6), 1.2, () => {}).p; if (this.score(z) < this.score(best) - 1e-6) best = z } } } finally {")
open(p,'w').write(s); print('ok')

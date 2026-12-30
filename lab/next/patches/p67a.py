# p67a.py <js folder> (after p66c): quickpay looks at steps for money that are given in seconds as well (Raw Blowfish out of a stored plan, 87'000 GP an hour where the Marauder brings 300'000)
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("if (x.k !== 'do' || x.u[0] !== 'gp' || d < 300 || t < from) continue; let o = D.get(x);","const timed = x.k === 'do' && x.u[0] === 'sec' && x.u[1] === 1; if (x.k !== 'do' || x.u[0] !== 'gp' && !timed || d < 300 || t < from) continue; let u = x.u; if (timed) { this.prices(st); u = ['gp', 0, this.funds(p.snap[k + 1][1])]; if (!(u[2] - this.funds(st) > 1000)) continue }      // (a step for money that is given in seconds: whatever else it brings, the repair makes up for, or it stays)\n      let o = D.get(x);")
r("const y = this.do(z, x.u); return [this.stint(st, t, y, k) ?? d * z[1] / Math.max(1e-12, c[0][1]), y] }) }).filter(z => z[0] < 1.03 * d)","const y = this.do(z, u); return [this.stint(st, t, y, k) ?? d * z[1] / Math.max(1e-12, c[0][1]), y] }) }).filter(z => z[0] < (timed ? 0.7 : 1.03) * d)")
open(f,'w').write(s); print('ok')

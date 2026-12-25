# p25p.py <js dir with p25o>: a part of a block keeps what its gear was chosen for; tap takes few large blocks; makeroom does not try the same thing for ever
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('planner.js',[
("  bit(x, s) { return { ...x, u: ['sec', this.earns(x.u) ? 1 : 0, s] } }","  bit(x, s) { return { ...x, u: ['sec', this.earns(x.u) ? 1 : 0, s, ...this.meant(x.u)] } }\n  /* what the gear of a block was chosen for, as the end of a block that runs for a time */\n  meant(u) { return u.length > 4 ? u.slice(3, 5) : /^(xp|have|mxp|marks)$/.test(u[0]) ? [u[0], u[1]] : [] }",1),
("  forsale(x, d, f) { return [{ ...x, u: ['sec', 1, d * f] },","  forsale(x, d, f) { return [{ ...x, u: ['sec', 1, d * f, ...this.meant(x.u)] },",1),
("    for (let k = z.k - 1; k >= (this.floor || 0) && owe > 0; k--) { const j = at.get(g[k]); if (j === undefined || !(rest[j] > 0) || !this.toils(g[k])) continue; const d = B.snap[j + 1][0] - B.snap[j][0], f = Math.min(1, rest[j] / all[j], owe / all[j]); if (!(d * f > 120) || !(all[j] * f > 0.02 * owe)) continue; g.splice(k, 1, ...this.forsale(g[k], d, f)); owe -= all[j] * f; low = k } return low\n",
 "    const c = []; for (let k = z.k - 1; k >= (this.floor || 0); k--) { const j = at.get(g[k]); if (j !== undefined && rest[j] > 0 && this.toils(g[k])) c.push([Math.min(rest[j], all[j]), k, j]) } c.sort((a, b) => b[0] - a[0]); const l = []; let sum = 0; for (const z of c) { if (sum >= owe || l.length > 2) break; l.push(z); sum += z[0] } if (!(sum >= owe)) return -1      // a few blocks have to do, else many small parts come out\n    for (const [v, k, j] of l.sort((a, b) => b[1] - a[1])) { const d = B.snap[j + 1][0] - B.snap[j][0]; let f = Math.min(1, v / all[j], owe / all[j]); if (f > 0.8 && v >= 0.999 * all[j]) f = 1; if (!(d * f > 120)) continue; g.splice(k, 1, ...this.forsale(g[k], d, f)); owe -= all[j] * f; low = k } return low\n",1),
("if (this.place[i] >= 0 || last[i] > N || last[i] < k || !(need > 1e-9) ||","if (this.place[i] >= 0 || last[i] > N || last[i] < k || !(need > 1e-9) || (this.redone?.get(i) || 0) > 1 ||",1),
("lack -= n\n    } for (const [u, b] of ins","lack -= n; if (this.redone) this.redone.set(i, (this.redone.get(i) || 0) + 1)\n    } for (const [u, b] of ins",1),
("const cleared = this.cleared_; this.cleared_ = 0;","const cleared = this.cleared_, redone = this.redone; this.cleared_ = 0; this.redone = new Map();",1),
("this.cleared_ = cleared;","this.cleared_ = cleared; this.redone = redone;",1),
])

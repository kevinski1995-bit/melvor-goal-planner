# p50f: what a smaller purchase of slots really saves: only the last one saves its money, for the others it is due at the next purchase, and that helps only where money comes more quickly then. The slimmer took all of them out again and again (hoping for 300 h), and the repair had to put them back
import sys
d=sys.argv[1]; p=d+'/planner.js'; s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""    } close(); return out
  }""","""    } close(); if (!out.length) return out; const S = pl.snap, B = []; let v = 0, z = 0; for (let k = 0; k < N; k++) {      // what it saves in seconds: until the next purchase that stays, or for good
      const x = g[k]; if (x.k === 'slots') { if (S[k + 1][1].bank > S[k][1].bank) B.push([k, v]) } else if (x.k === 'do' && x.u[0] === 'gp') { const t = S[k + 1][0] - S[k][0], f = this.funds(S[k + 1][1]) - this.funds(S[k][1]); if (t > 60 && f > 0) { v = t / f; for (; z < B.length; z++) if (!B[z][1]) B[z][1] = v } }
    }
    const M = new Map(out.map(y => [y[0], y])); let next = 0; for (let i = B.length - 1; i >= 0; i--) { const [k, w] = B[i], y = M.get(k), a = w || Math.min(this.cg, 1); if (y) y.push(y[2] * Math.max(0, a - next)); if (!y || y[1] > 0) next = a } return out
  }""")
a=s.index("let sum = 0, id = ''; const m = l[l.length - 1][0]"); b=s.index("for (const z of l) id += z[1] + ':' + z[2] + ' ';",a)
s=s[:a]+"let sum = 0, id = ''; for (const z of l) sum += z[3]; "+s[b:]
r("const g = pl.genes, S = pl.snap, l = this.roomier(pl); this.slimid = '';","const l = this.roomier(pl); this.slimid = '';")
r("""  slim(pl, part = 0, parts = 1) {
    const g = pl.genes, N = g.length, out = this.roomier(pl); const l =""","""  slim(pl, part = 0, parts = 1, any = false) {      // any: also those that save nothing but slots
    const g = pl.genes, N = g.length, all = this.roomier(pl), out = any ? all : all.filter(z => z[3] > Math.max(1, 5e-6 * pl.T)); const l =""")
r("k = this.slim(q, a, b); if (k < 0","k = this.slim(q, a, b, deep); if (k < 0")
open(p,'w',encoding='utf8').write(s); print('ok')

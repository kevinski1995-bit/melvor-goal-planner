# p26f.py <js dir with p26e>: dragged: a block that had nothing to do in the old plan (left over from the search) does not make up for much now
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("const x = pl.genes[k], B = pl.from; if (x.k !== 'do' || x.u[0] !== 'have' || this.pulled_.has(x) || !B || !(B.snap.length > B.genes.length)) return null; const at = B.at ||= new Map(B.genes.map((x, n) => [x, n])), j = at.get(x); if (j === undefined) return null\n",
"""const x = pl.genes[k], B = pl.from; if (x.k !== 'do' || !(x.u[0] === 'have' || x.u[0] === 'xp' || x.u[0] === 'mxp') || this.pulled_.has(x) || !B || !(B.snap.length > B.genes.length)) return null; const at = B.at ||= new Map(B.genes.map((x, n) => [x, n])), j = at.get(x); if (j === undefined) return null
    if (B.snap[j + 1][0] - B.snap[j][0] < 0.01) {      // it had nothing to do there and is only left over: whoever lacks something finds the best way to it
      const [f, to, end] = x.u, s = pl.snap[k][1], have = f === 'have' ? s.items[to] : f === 'xp' ? s.xp[to] : s.mxp[to]; if (!(end - have > 1e-6) || x.a === 'AGI') return null; const a = this.tier(s, x.a); let v = 0; if (a.kind !== 'combat') { const r = this.rec(s, a, x.c || 0, this.gearFor(s, a, x.c || 0, x.u)); if (r) v = this.worth(a, r, x.u) }
      if (v > 0 && (end - have) / v < 300) return null; this.pulled_.add(x); pl.genes[k] = { ...x, u: [f, to, have] }; return null
    } if (x.u[0] !== 'have') return null
""")
open(D+'/planner.js','w').write(s)

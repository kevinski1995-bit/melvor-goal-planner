# p26d.py <js dir with p26c>: dragged: a block that lacks far more than before is first asked how much of it is still needed behind it
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("const t = more * (t1 - t0) / y; if (!(t > 1800)) return null\n", """const t = more * (t1 - t0) / y; if (!(t > 1800)) return null
    let need = 0; const eats = new Map(); B.genes.forEach((z, n) => { const q = B.snap[n][1].items[i] - B.snap[n + 1][1].items[i]; if (q > 1e-9) eats.set(z, q) }); for (let n = k + 1; n < pl.genes.length; n++) { const q = eats.get(pl.genes[n]); if (q) need += q } if (B.last_ ? B.last_.has(i) : true) need += 1; for (const [g, q] of this.goal.items) if (g === i) need += q
    if (need < x.u[2] - 1e-6 && need * 1.02 < st.items[i] + 0.98 * more) { pl.genes[k] = { ...x, u: ['have', i, need * 1.02] }; return null }      // (what asked for it stands before it now)
""")
open(D+'/planner.js','w').write(s)

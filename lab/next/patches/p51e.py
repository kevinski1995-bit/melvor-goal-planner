import sys
d=sys.argv[1]
def patch(f, reps):
    p=f'{d}/{f}'; s=open(p).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('search.js',[
 # what is fetched by long fights counts net of the training they do, also when it has a price
 ("else if (u < 1e15) c += miss * u; else { const w = this.route(p, W, k, gpc, j, x * m, memo, deep + 1, S); if (!w) { c = Infinity; break } c += w.cost; steps.push(...w.steps) }",
  "else { const v = u < 1e15 ? miss * u : Infinity, w = v === Infinity || v > 900 && this.netto ? this.route(p, W, k, gpc, j, x * m, memo, deep + 1, S) : null; if (w && w.cost < v) { c += w.cost; steps.push(...w.steps) } else if (v < Infinity) c += v; else { c = Infinity; break } /* (tasks and long fights train on the way: that counts less than the price says) */ }"),
 ("const secs = n / f, s = this.chiefly(a)","const secs = Math.max(0.02 * n, n - W.low(k, i)) / f, s = this.chiefly(a)"),
])

import sys
D=sys.argv[1]
def patch(f, reps):
    p=D+'/'+f; t=open(p).read()
    for a,b in reps:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(p,'w').write(t)
patch('search.js',[
 # money that nothing asks for any more costs nothing
 ("gp.push(b) }); this.pr_ = { p, gp, l, own, m: new Map() } }",
  "gp.push(b) }); const N = p.genes.length, low = new Float64Array(N + 2); low[N + 1] = Infinity; for (let n = N; n >= 0; n--) low[n] = p.snap[n] ? Math.min(low[n + 1], this.funds(p.snap[n][1])) : low[n + 1]; this.pr_ = { p, gp, l, own, m: new Map(), low } }"),
 ("const g = Math.min(this.cg, c.gp[k] > 0 ? 1 / c.gp[k] : BIG), st = p.snap[k][1],",
  "const g0 = Math.min(this.cg, c.gp[k] > 0 ? 1 / c.gp[k] : BIG), over = p.snap[k + 1] ? c.low[k + 1] - (this.goal.gp || 0) : 0, g = over > 0 && over < Infinity ? g0 * Math.max(0.05, 1 - over * g0 / Math.max(60, p.snap[k + 1][0] - p.snap[k][0])) : g0, st = p.snap[k][1],"),
 ("  /* what things cost at block k of the plan: seconds per GP (best earner so far), per tablet, per XP of each skill.",
  "  /* what things cost at block k of the plan: seconds per GP (best earner so far; next to nothing as far as the plan never gets below that much money again: what is left over at the end was earned in vain), per tablet, per XP of each skill."),
])

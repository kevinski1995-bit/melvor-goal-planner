# p25h.py <js dir with p25g>: a block for money costs only what the training it brings does not make up for
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('search.js',[
("const v = this.funds(S[k + 1][1]) - this.funds(S[k][1]); if (v > 0) M.push([k, v, len(k)]) })","const v = this.funds(S[k + 1][1]) - this.funds(S[k][1]); if (!(v > 0)) return; let c = len(k); T.skills.forEach((_, z) => { const y = S[k + 1][1].xp[z] - S[k][1].xp[z]; if (y > 0) c -= this.eased(p, k, z, y) }); M.push([k, v, len(k), c]) })      // [block, GP, seconds, seconds without the training that it saves later on]",1),
("for (const [m, v, d] of M) if (m > k && q > 0) { const y = Math.min(q, v); t += y / v * d; q -= y }","for (const [m, v, , c] of M) if (m > k && q > 0) { const y = Math.min(q, v); t += y / v * Math.max(0, c); q -= y }",1),
("    for (const [m, v, d] of M) {\n      if (d < Math.max(30, 1e-4 * p.T)) continue; const s = S[m][1], x = g[m]; let was = d; T.skills.forEach((_, z) => { const y = S[m + 1][1].xp[z] - s.xp[z]; if (y > 0) was -= this.eased(p, m, z, y) }); const l = [],","    for (const [m, v, d, was] of M) {\n      if (d < Math.max(30, 1e-4 * p.T) || was < sure) continue; const s = S[m][1], x = g[m], l = [],",1),
])

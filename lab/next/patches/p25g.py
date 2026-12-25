# p25g.py <js dir with p25e, p25f>: the training that a way to money saves is read off the plan: the blocks for experience of that skill that come next
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('planner.js',[
("  /* seconds of later training in plan p that a way to so much money saves at block k */\n  saves(p, k, st, gp) {\n    const e = p.snap[p.genes.length][1], cost = this.costs(p, k); return z => {",
 "  /* what y more experience in skill s is worth at block k of plan p: the time of the blocks for experience of that skill that come next, as far as it goes */\n  eased(p, k, s, y) {\n    const c = p.goods_, L = c.xp ||= new Map(); let l = L.get(s); if (!l) { L.set(s, l = []); p.genes.forEach((x, n) => { if (x.k !== 'do' || x.u[0] !== 'goal' && !(x.u[0] === 'xp' && x.u[1] === s)) return; const a = p.snap[n], b = p.snap[n + 1], d = b[1].xp[s] - a[1].xp[s]; if (d > 0 && b[0] - a[0] > 0.01) l.push([n, d, b[0] - a[0]]) }) }\n    let v = 0; for (const [n, d, t] of l) { if (n <= k) continue; if (y <= d) return v + t * y / d; v += t; y -= d } return v\n  }\n  /* seconds of later training in plan p that a way to so much money saves at block k */\n  saves(p, k, st, gp) {\n    this.goods(p); return z => {",1),
("for (const [s, y] of [[a.skill, r.xp], ...r.xp2]) if (y > 0) v += Math.min(y * gp / w, Math.max(0, e.xp[s] - st.xp[s])) * (cost.xp.get(s) || 0); return v }","for (const [s, y] of [[a.skill, r.xp], ...r.xp2]) if (y > 0) v += this.eased(p, k, s, y * gp / w); return v }",1),
])
edit('search.js',[
("const s = S[m][1], x = g[m], cost = this.costs(p, m), credit = l => { let c = 0; for (const [z, y] of l) c += Math.min(Math.max(0, y), Math.max(0, e.xp[z] - s.xp[z])) * (cost.xp.get(z) || 0); return c }, was = d - credit(T.skills.map((_, z) => [z, S[m + 1][1].xp[z] - s.xp[z]])),","const s = S[m][1], x = g[m]; let was = d; T.skills.forEach((_, z) => { const y = S[m + 1][1].xp[z] - s.xp[z]; if (y > 0) was -= this.eased(p, m, z, y) }); const",1),
])

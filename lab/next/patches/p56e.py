import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('count',c,'of',n,'|',a[:80]); sys.exit(1)
    s=s.replace(a,b)
r("  /* the skill that makes most of the GP of a plan */","""  /* A plan in parts: what follows one another for fights, or for one skill. Short blocks and purchases belong to the long block after them, for which they are mostly made. [[first block, last block, kind], ..] */
  parted(p, long = 600) {
    const g = p.genes, S = p.snap, out = []; let a = 0; g.forEach((x, k) => { if (x.k !== 'do' || S[k + 1][0] - S[k][0] < long) return; const d = this.act(x.a), kind = x.a === 'AGI' ? 'AGI' : d.kind === 'combat' ? 'fight' : d.skill, z = out[out.length - 1]; if (z && z[2] === kind) z[1] = k; else out.push([a, k, kind]); a = k + 1 })
    if (out.length) out[out.length - 1][1] = g.length - 1; return out
  }
  /* A long step for GP is not needed where something that has to be done anyway brings the GP: twelve hours against the Master Farmer for the seeds bring over a million, but they come after ten hours of theft for the gloves of a thief.
     A whole part of the plan is put before the step for money, which then ends sooner by itself. No single block can go there: a fight needs the levels and the gear that the part makes before */
  funded(p, secs = 2) {
    const end = Date.now() + 1000 * secs, stat = this.funded_ = { tried: 0, ok: 0, s: 0 }, no = this.unfunded ||= new WeakMap(); if (!(p.snap.length > p.genes.length)) return p
    for (let more = true; more && Date.now() < end;) { more = false
      const g = p.genes, S = p.snap, N = g.length, dt = k => S[k + 1][0] - S[k][0], pay = g.map((x, k) => k).filter(k => g[k].k === 'do' && g[k].u[0] === 'gp' && dt(k) > Math.max(900, 0.01 * p.T)).sort((a, b) => dt(b) - dt(a)).slice(0, 6), parts = this.parted(p); if (!pay.length || parts.length < 2) return p
      search: for (const m of pay) { const mem = no.get(g[m]) || new Set(); no.set(g[m], mem)
        for (const [a, b] of parts) { if (a <= m || Date.now() > end) continue; const key = g[a].a + '|' + g[b].a + '|' + (b - a); if (mem.has(key)) continue; const won = this.funds(S[b + 1][1]) - this.funds(S[a][1]) ; if (!(won > 0.05 * (this.funds(S[m + 1][1]) - this.funds(S[m][1])))) continue; mem.add(key)
          const F = g.slice(a, b + 1).map(x => ({ ...x })), z = F.findIndex(x => x.k === 'do' && x.u[0] === 'goal'); if (z >= 0) { const st = S[a + z][1], l = [...this.goal.items.filter(q => st.items[q[0]] < q[1] - 1e-6).map(q => ['have', ...q]), ...this.goal.xp.filter(q => st.xp[q[0]] < q[1] - 1).map(q => ['xp', ...q]), ...this.goal.mxp.filter(q => st.mxp[q[0]] < q[1] - 1).map(q => ['mxp', ...q])]; if (l.length !== 1) continue; F[z].u = l[0] }
          stat.tried++; const q = this.clone(p); q.genes = [...g.slice(0, m), ...F, ...g.slice(m, a), ...g.slice(b + 1)]; if (!this.repair(q, p.T - 1, m, 300) || !(this.score(q) < this.score(p) - 1)) continue; stat.ok++; stat.s += p.T - q.T; p = q; more = true; break search }
      }
    }
    return p
  }
  /* the skill that makes most of the GP of a plan */""")
open(f,'w').write(s); print('ok')

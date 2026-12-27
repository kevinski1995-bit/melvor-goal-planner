import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
i=s.index("  /* A long step for GP is not needed where something"); j=s.index("  /* the skill that makes most of the GP of a plan */",i)
s=s[:i]+"""  /* The best way to money is often what has to be done later anyway: ten hours of theft for the gloves of a thief, and after that twelve hours against the Master Farmer for the seeds, whose loot nobody needs. A long step for GP gives way to
     the longest block of a later part of the plan, all of it or for a share of the GP, with what that part makes before it (levels, gear, food: a fight cannot do without). Later that block has less to do. No single change finds this */
  funded(p, secs = 2, stat = this.funded_ = { tried: 0, ok: 0, s: 0 }) {
    const end = Date.now() + 1000 * secs, no = this.unfunded ||= new WeakMap(), leash = this.leash; if (!(p.snap.length > p.genes.length)) return p
    this.leash = 0; try { for (let more = true; more && Date.now() < end;) { more = false
      const g = p.genes, S = p.snap, dt = k => S[k + 1][0] - S[k][0], pay = g.map((x, k) => k).filter(k => g[k].k === 'do' && g[k].u[0] === 'gp' && dt(k) > Math.max(900, 0.01 * p.T)).sort((a, b) => dt(b) - dt(a)).slice(0, 6), parts = this.parted(p); if (!pay.length || parts.length < 2) return p
      search: for (const m of pay) { const mem = no.get(g[m]) || new Set(); no.set(g[m], mem); const f0 = this.funds(S[m][1]), all = g[m].u[2] - f0
        for (const [a, b] of parts) { if (a <= m) continue; let c = -1; for (let k = a; k <= b; k++) if (g[k].k === 'do' && g[k].a !== 'AGI' && g[k].a !== g[m].a && !this.earns(g[k].u) && dt(k) > 900 && (c < 0 || dt(k) > dt(c))) c = k; if (c < 0) continue; { const n = g.findIndex((x, k) => k >= a && x.k === 'do' && x.a === g[c].a && dt(k) > 300); if (n >= 0 && n < c) c = n } const key = g[a].a + '|' + g[c].a + '|' + (c - a); if (mem.has(key)) continue; mem.add(key)
          for (const f of [1, 0.6, 0.3]) { if (Date.now() > end) break search; const { h, s, e, ...main } = g[c], q = this.clone(p); q.genes = [...g.slice(0, m), ...g.slice(a, c).map(x => ({ ...x })), { ...main, u: ['gp', g[m].u[1], f0 + f * all] }, ...(f < 1 ? [g[m]] : []), ...g.slice(m + 1)]
            stat.tried++; if (!this.repair(q, 1.06 * p.T, m, 300)) continue; const r = this.score(q) < this.score(p) - 1 ? q : this.brush(q, Math.max(0.4, 0.15 * secs)); if (!stat.best || r.T < stat.best.T) stat.best = r; (stat.l ||= []).push([f, Math.round((q.T - p.T) / 60), Math.round((r.T - p.T) / 60)]); if (!(this.score(r) < this.score(p) - 1)) continue; stat.ok++; stat.s += p.T - r.T; p = r; more = true; break search }
        }
      }
    } } finally { this.leash = leash }      // (it is behind the old plan for a long time and catches up at the end)
    return p
  }
"""+s[j:]
open(f,'w').write(s); print('ok')

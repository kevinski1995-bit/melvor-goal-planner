import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def once(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
i=s.index("  /* The best way to money is often what has to be done later anyway"); j=s.index("  /* the skill that makes most of the GP of a plan */",i)
s=s[:i]+"""  /* The best way to money is often what has to be done later anyway: ten hours of theft for the gloves of a thief, and after that twelve hours against the Master Farmer for the seeds, whose loot nobody needs. The long steps for GP and what could
     take their place: [block of the step, first block of the later part, its main block, name], those with the most to gain first. No single change finds this */
  payers(p) {
    const g = p.genes, S = p.snap, l = []; if (!(S.length > g.length)) return l; const dt = k => S[k + 1][0] - S[k][0], parts = this.parted(p); if (parts.length < 2) return l
    const pay = g.map((x, k) => k).filter(k => g[k].k === 'do' && g[k].u[0] === 'gp' && dt(k) > Math.max(900, 0.01 * p.T)).sort((a, b) => dt(b) - dt(a)).slice(0, 6)
    for (const m of pay) for (const [a, b] of parts) { if (a <= m) continue; let c = -1; for (let k = a; k <= b; k++) if (g[k].k === 'do' && g[k].a !== 'AGI' && g[k].a !== g[m].a && !this.earns(g[k].u) && dt(k) > 900 && (c < 0 || dt(k) > dt(c))) c = k; if (c < 0) continue; const n = g.findIndex((x, k) => k >= a && x.k === 'do' && x.a === g[c].a && dt(k) > 300); if (n >= 0 && n < c) c = n; l.push([m, a, c, g[a].a + '|' + g[c].a + '|' + (c - a), Math.min(dt(m), dt(c))]) }
    return l.sort((a, b) => b[4] - a[4])
  }
  /* the step for GP m of plan p gives way to block c of a later part, for the share f of the GP, with what that part makes before it (levels, gear, food: a fight cannot do without). Later that block has less to do. Null: does not work, or takes much longer */
  repay(p, [m, a, c], f, lim = 1.06) {
    const g = p.genes, u = g[m].u, f0 = this.funds(p.snap[m][1]), { h, s, e, ...main } = g[c], q = this.clone(p), leash = this.leash; q.genes = [...g.slice(0, m), ...g.slice(a, c).map(x => ({ ...x })), { ...main, u: ['gp', u[1], f0 + f * (u[2] - f0)] }, ...(f < 1 ? [g[m]] : []), ...g.slice(m + 1)]
    this.leash = 0; try { return this.repair(q, lim * p.T, m, 300) ? q : null } finally { this.leash = leash }      // (it is behind the old plan for a long time and catches up at the end)
  }
  /* the next such change of p that was not tried yet, for a line of its own (branch) */
  funding(p) {
    const no = this.unfunded ||= new WeakMap(); for (const z of this.payers(p)) { const x = p.genes[z[0]], M = no.get(x) || new Map(); no.set(x, M); const l = M.get(z[3]) || this.rng.next() < 0.5 && [1, 0.6, 0.3] || [0.6, 1, 0.3]; M.set(z[3], l); while (l.length) { const q = this.repay(p, z, l.shift(), 1.1); if (q) return q; if (this.due && Date.now() > this.due) return null } } return null
  }
"""+s[j:]
once("    const M = this.mainly(best); if (!M) return null; const [i, n, , k] = M, st = best.snap[k][1]","    if (S.paid !== best && this.funds_ !== false) { if (R.next() < 0.5) { const q = this.funding(best); if (q) return [q, 'funded']; S.paid = best } }\n    const M = this.mainly(best); if (!M) return null; const [i, n, , k] = M, st = best.snap[k][1]")
open(f,'w').write(s); print('ok')

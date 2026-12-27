import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('count',c,'of',n,'|',a[:80]); sys.exit(1)
    s=s.replace(a,b)
r("  /* The skill that makes most" if False else "  /* the skill that makes most of the GP of a plan */","""  /* Several things at once: from the moment on when only one of them is missing, the rest is a goal of its own, and the action that has brought them all is seldom the best one for it. Bob the Farmer has every seed, but a Magic Tree
     Seed comes twice as fast from the Master Farmer in combat. The plan is cut there, and what is left is planned like a running game. seeds: (kind, what, amount) => lists of blocks to begin with */
  lonely(p, secs = 4, seeds = null) {
    const G = this.goal, S = p.snap, N = p.genes.length, stat = this.lonely_ = { from: p.T, why: '' }; if (!(S.length > N) || G.gp > 0 || (G.fill || []).length || (G.own || []).length || (G.buy || []).length) return p
    const when = (get, n) => { let k = N; while (k >= 0 && get(S[k][1]) >= n - 1e-6) k--; if (k < 0) return [0, -1]; if (k >= N) return [p.T, N - 1]; const a = get(S[k][1]), b = get(S[k + 1][1]); return [S[k][0] + (S[k + 1][0] - S[k][0]) * (b > a ? Math.min(1, (n - a) / (b - a)) : 1), k] }
    const l = [...G.items.map(([i, n]) => [...when(s => s.items[i], n), 'have', i, n]), ...G.xp.map(([s, x]) => [...when(z => z.xp[s], x), 'xp', s, x]), ...G.mxp.map(([m, x]) => [...when(z => z.mxp[m], x), 'mxp', m, x])].sort((a, b) => b[0] - a[0]); if (l.length < 2) return p
    const [t, k, ...u] = l[1], left = p.T - t; Object.assign(stat, { at: t, left, what: l[0].slice(2) }); if (k < 0 || !(left > Math.max(1800, 0.02 * p.T))) { stat.why = 'short'; return p }
    const g = p.genes[k], B = this.plan([...p.genes.slice(0, k), g.k === 'do' && g.a !== 'AGI' ? { ...g, u } : g]); try { this.simulate(B, 0) } catch (e) { if (!(e instanceof Short) || e.kind !== 'goal') { if (!(e instanceof Short)) throw e; stat.why = 'cut ' + e.kind; return p } }
    const Q = new this.constructor(this.T, { ...G, label: 'lonely' }, this.rng.int(1e9), this.copy(B.snap[B.genes.length][1])); Q.brim.set(this.brim); Q.t0 = this.t0; Q.enough = this.enough; Q.keep = this.keep.slice(); Q.loot = this.loot; Q.cushion = this.cushion; Q.occ = this.occ; Q.slims = false; Q.estimate(); Q.due = Date.now() + 1500 * secs
    const w = Q.launch(secs, 400, seeds ? seeds(...l[0].slice(2)) : []); stat.new = w ? w.T : 0; if (!w || !(w.T < left - 60)) { stat.why = w ? 'longer' : 'none'; return p }
    const q = this.plan([...B.genes.map(x => ({ ...x })), ...w.genes]); if (!this.repair(q, p.T - 1, 0, 300)) { stat.why = 'mended ' + (q.why && q.why.kind); return p } stat.to = q.T; return q
  }
  /* the skill that makes most of the GP of a plan */""")
open(f,'w').write(s); print('ok')

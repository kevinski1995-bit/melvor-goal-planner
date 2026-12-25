# js27b = js27a + packs of charges (gloves) in repairs: the money for a row of packs is made before the first of them, what is made on the way comes before them, too (it would wear them), and as many packs at once as the block used in the old plan
import sys; D = sys.argv[1]; f = D + '/planner.js'; s = open(f).read()
def rep(a, b, n=1):
    global s; c = s.count(a); assert c == n, (c, a[:80]); s = s.replace(a, b)
rep("e.raw = e.amt; if (pl.from && !this.scant) this.makeup(pl, e); if (e.kind === 'gp' && pl.from && (k = this.tap(pl, e)) >= 0) continue; k = this.fix(pl, e); if (k === null && !fresh && last !== s) { last = s; was ||= this.priced(); this.estimate(s); k = this.fix(pl, e) }",
    "e.raw = e.amt; if (e.kind === 'gp') this.headed(pl, e); if (pl.from && !this.scant) this.makeup(pl, e); if (e.kind === 'gp' && pl.from && (k = this.tap(pl, e)) >= 0) continue; const asker = pl.genes[e.k], pack = e.k && pl.genes[e.k - 1]; k = this.fix(pl, e); if (k === null && !fresh && last !== s) { last = s; was ||= this.priced(); this.estimate(s); k = this.fix(pl, e) }")
rep("""        if (k === null) { const x = pl.genes[e.k], i = x && x.k === 'do' && x.u[0] === 'have' ? x.u[1] : -1;""",
    """        if (k !== null && pack && pack.k === 'glove' && e.kind !== 'glove') k = this.rowed(pl, e.k, k, pack, asker)
        if (k === null) { const x = pl.genes[e.k], i = x && x.k === 'do' && x.u[0] === 'have' ? x.u[1] : -1;""")
rep("""  /* how far a state is: all its experience */
""", """  /* Packs of charges are bought in a row right before the block that wears them. Money that is missing somewhere in that row is made before the first pack: whatever makes it would wear them */
  headed(pl, z) { const g = pl.genes; let j = z.k, f = g[j].k === 'glove' ? j : -1; while (j > 0 && g[j - 1].k !== 'do') if (g[--j].k === 'glove') f = j; if (f >= 0 && f < z.k) { z.on = z.k; z.k = f } }
  /* the same for anything else: what was put in between the packs (up to block at) and the block that asked for it goes in front of them */
  rowed(pl, at, k, pack, asker) {
    const g = pl.genes; if (g[at - 1] !== pack || g[at] === asker) return k; const n = g.indexOf(asker, at); if (n < 0) return k; let j = at - 1; while (j > 0 && g[j - 1].k === 'glove') j--
    const row = g.splice(j, at - j); g.splice(n - row.length, 0, ...row); return Math.min(k, j)
  }
  /* how many packs block k still needs: what it used in the plan this one was made from, less what it has had; a block of which nothing is known gets half as many again as stand right before it */
  packs_(pl, k, i) {
    const g = pl.genes, B = pl.from, n = this.glove.get(i)[2], at = B && B.at, j = at ? at.get(g[k]) : undefined; let c = 1
    if (j !== undefined && B.snap.length > B.genes.length) { const had = pl.snap[k][1].items[i], used = B.snap[j][1].items[i] - B.snap[j + 1][1].items[i]; c = Math.ceil((used - had) / n - 1e-6) }
    else { let r = 0; while (k - r > 0 && g[k - r - 1].k === 'glove' && g[k - r - 1].i === i) r++; c = r >> 1 }
    return Math.max(1, Math.min(200, c))
  }
  /* how far a state is: all its experience */
""")
rep("if (money && k > z.k && g[k].k === 'glove') bill +=", "if (money && k > (z.on ?? z.k) && g[k].k === 'glove') bill +=")
rep("case 'glove': return ins([{ k: 'glove', i: what }]);", "case 'glove': return ins(Array.from({ length: this.packs_(pl, k, what) }, () => ({ k: 'glove', i: what })));")
open(f, 'w').write(s)

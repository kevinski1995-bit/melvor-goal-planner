# early purchases of slots for the whole plan (roomy): goes on where it had to stop (keep), later times, more than the cushion only where the slots are really cheap
import sys
d = sys.argv[1]; p = d + '/search.js'; s = open(p).read()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
r("  roomy(p, secs = 5, each = 900, share = 0.04, hours = 48) {", "  roomy(p, secs = 5, each = 900, share = 0.04, hours = 48, keep = false) {")
r("as the game counts them. Returns the plan */", "as the game counts them. keep: those that the plan has stay, and it only looks for what is missing behind them (a plan that is played already, or when the time was over: early_.open). Returns the plan */")
r("    if (p.genes.some(x => x.k === 'slots' && x.q)) {      // those of the last time go first", "    if (!keep && p.genes.some(x => x.k === 'slots' && x.q)) {      // those of the last time go first")
r("    const T0 = p.T, off = Math.max(0, (this.occ || 0)", """    let cost = keep ? this.roomed ?? -1 : 0; if (cost < 0) {      // a plan that runs already: what its purchases cost follows from the blocks that earn the money for them
      cost = 0; let r = 0; p.genes.forEach((x, k) => { const a = p.snap[k], b = p.snap[k + 1]; if (x.k === 'do' && x.u[0] === 'gp') { const f = this.funds(b[1]) - this.funds(a[1]); if (f > 0) r = (b[0] - a[0]) / f } else if (x.k === 'slots' && b[1].bank > a[1].bank) { if (x.q) cost += r * (pr[b[1].bank] - pr[a[1].bank]); r = 0 } })
    } const T0 = p.T - Math.min(cost, share * p.T), off = Math.max(0, (this.occ || 0)""")
r("stat = this.early_ = { from: p.T, to: p.T, tried: 0, bought: [] };", "stat = this.early_ = { from: p.T, to: p.T, tried: 0, bought: [], open: false };")
r("...[2, 4, 8, 16].map(h => p.snap.findIndex(", "...[2, 4, 8, 16, 32, 64, 128].filter(h => h < hours / 2).map(h => p.snap.findIndex(")
r("- (p.T - T0); if (last) {", "- (p.T - T0), dear = last ? last[0].T - p.T + 120 * (n - last[2]) : 0; if (last) {")
r("const z = put(l === k ? first(n) : last[4], n, most); return z &&", "const z = put(l === k ? first(n) : last[4], n, Math.min(most, dear)); return z &&")
r("best = z }      // more than the cushion only as long as that is cheap", "best = z }      // more than the cushion only as long as that is cheap: two minutes for a slot (some hours later the money comes far more quickly)")
r("      if (!best) break; const [q, a, n, s] = best; p = q; by.push([a, n]);", "      if (!best) { stat.open = Date.now() >= end; break } const [q, a, n, s] = best; p = q; by.push([a, n]);")
r("k = s + 1\n    } stat.to = p.T; return p", "k = s + 1; if (Date.now() >= end) stat.open = true\n    } stat.to = p.T; this.roomed = p.T - T0; return p")
open(p, 'w').write(s)

p = d + '/core.js'; s = open(p).read(); r("this.tidied = this.early_ =", "this.tidied = this.roomed = this.early_ ="); open(p, 'w').write(s)

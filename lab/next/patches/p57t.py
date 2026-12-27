# p57t: tools (rod, axe, pickaxe) early also in long plans: betimes went through all purchases from the start in every call and never came to the tools in a plan of 900 blocks. Now the tools come first, the one with most work before it at the front, then the others,
# from where it stopped the last time. A step for money that the tool helps is split at its price, and only what was saved up for this purchase is taken out of the later steps for money
import sys
d = sys.argv[1]
def rep(f, pairs):
    s = open(d + '/' + f, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:90])
        s = s.replace(a, b)
    open(d + '/' + f, 'w', encoding='utf8').write(s)
rep('search.js', [
 ("  betimes(p, secs = 0.4) {\n", """  betimes(p, secs = 0.4) {
"""),
 ("""    this.slims = false; try {
      for (let k = 1; k < p.genes.length && Date.now() < end; k++) {
        const x = p.genes[k]; if (x.k !== 'buy' || B[x.g].kind === 'auto' || p.snap[k][1].own[x.g] || p.snap[k][1].bt[x.g] & 128) continue; const g""", """    this.slims = false; try {
      const one = k => {      // the purchase in block k: the first block that is different then, -1: it stays where it is
        const x = p.genes[k]; if (x.k !== 'buy' || B[x.g].kind === 'auto' || p.snap[k][1].own[x.g] || p.snap[k][1].bt[x.g] & 128) return -1; const g"""),
 ("Math.abs(was[2] - p.T) < 60) continue; M.set(x, [p.genes[m], p.genes[k - 1], p.T]);", "Math.abs(was[2] - p.T) < 60) return -1; M.set(x, [p.genes[m], p.genes[k - 1], p.T]);"),
 ("if (z && z[0] < m && !tries.some(y => y[2] && y[1] === z[0])) { const l = less(rest.slice(), z[0]); l.splice(z[0], 0, x); tries.push([l, z[0], 15]) } } }", """if (z && z[0] < m && !tries.some(y => y[2] && y[1] === z[0])) {
              let i = z[0], low = Infinity; for (let n = k; n > z[0]; n--) { const f = this.funds(S[n][1]); if (f < low) { low = f; i = n } } const l = less(rest.slice(), i), y = p.genes[z[0]], split = y.u[0] === 'gp' && y.u[2] > 1.05 * cost && this.funds(S[z[0]][1]) < cost; l.splice(z[0], split ? 1 : 0, ...(split ? [{ ...y, u: ['gp', 0, 1.0002 * cost] }, x, y] : [x])); tries.push([l, z[0], 15])      // (what is spent on something else in between has to be earned as before)
            } } }"""),
 ("if (this.repair(q, fixes ? p.T - 1 : p.T + 0.5, from, fixes || 3)) { p = q; stat.ok++; stat.s += T0 - q.T; k = Math.max(0, from); break } }\n      }\n", """if (this.repair(q, fixes ? p.T - 1 : p.T + 0.5, from, fixes || 3)) { p = q; stat.ok++; stat.s += T0 - q.T; return Math.max(0, from) } } return -1
      }
      for (let n = 0; n < 60 && Date.now() < end; n++) if (!this.toolsin(p, of).some(x => Date.now() < end && one(p.genes.indexOf(x)) >= 0)) break
      let k = Math.max(1, p.genes.indexOf(this.halted_)), c = p.genes.length; for (; c > 0 && Date.now() < end; c--) { if (k >= p.genes.length) k = 1; const j = one(k); if (j >= 0) c += k - j; k = j >= 0 ? j + 1 : k + 1 } this.halted_ = p.genes[k]
"""),
 ("  /* A step that ends with a thing that no later step uses", """  /* the tools that plan p buys (of: the skill of each), first the one with most work of its skill before it that it could have helped already */
  toolsin(p, of) {
    const S = p.snap, l = []; p.genes.forEach((x, k) => {
      const s = x.k === 'buy' ? of[x.g] : -1; if (!(s >= 0) || S[k][1].own[x.g]) return; const b = this.T.boosts[x.g]; let t = 0
      for (let i = k - 1; i >= 0; i--) { const y = p.genes[i], st = S[i][1]; if (!b.reqs.every(q => this.has(st, q)) || !b.anc.every(a => this.has(st, [4, a]))) break; if (y.k === 'do' && this.act(y.a).skill === s) t += S[i + 1][0] - S[i][0] } if (t > 60) l.push([t, x])
    }); return l.sort((a, b) => b[0] - a[0]).map(z => z[1])
  }
  /* A step that ends with a thing that no later step uses"""),
])

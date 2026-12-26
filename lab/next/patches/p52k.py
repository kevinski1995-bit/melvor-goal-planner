#!/usr/bin/env python3
# p52k: mends/mendin on very long plans: what a fix has changed is found from both ends of the list instead of with sets of all blocks (3 sets of thousands of blocks per fix)
import sys
d=sys.argv[1]; p=d+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""      const old = new Set(pl.genes), k = this.mendin(pl, z), to = [], left = new Map(); if (k === null || k === undefined) return k; const on = new Set(pl.genes), id = x => x.a + '|' + x.c + '|' + x.u[0] + '|' + x.u[1]; let gone = null
      pl.genes.forEach((x, n) => { if (old.has(x) || x.k !== 'do' || x.f >= 0 || x.a === 'AGI' || this.act(x.a).kind !== 'combat') return; gone ||= new Set([...old].filter(y => y.k === 'do' && !on.has(y)).map(id)); if (gone.has(id(x)) || !pl.snap[k]) return; const [t, st] = pl.snap[Math.min(n, k)] || pl.snap[k]; to.push([n, this.dine(pl.from, t, st, x, left)]) }); for (const [n, l] of to.reverse()) pl.genes.splice(n, 1, ...l); return k
""","""      const was = pl.genes.slice(), k = this.mendin(pl, z), to = [], left = new Map(); if (k === null || k === undefined) return k; const id = x => x.a + '|' + x.c + '|' + x.u[0] + '|' + x.u[1]; let gone = null
      const { fresh, lost } = this.differ(was, pl.genes); for (const n of fresh) { const x = pl.genes[n]; if (x.k !== 'do' || x.f >= 0 || x.a === 'AGI' || this.act(x.a).kind !== 'combat') continue; gone ||= new Set(lost.filter(y => y.k === 'do').map(id)); if (gone.has(id(x)) || !pl.snap[k]) continue; const [t, st] = pl.snap[Math.min(n, k)] || pl.snap[k]; to.push([n, this.dine(pl.from, t, st, x, left)]) } for (const [n, l] of to.reverse()) pl.genes.splice(n, 1, ...l); return k
""")
r("""    const old = new Set(pl.genes), k = this.mend(pl, z); pl.genes.forEach((x, n) => { if (!old.has(x) && !x.h && (x.k === 'item' || x.k === 'do' && x.u[0] === 'have')) { const y = pl.genes[n] = { ...x, h: 1 }; if (this.asked_.has(x)) this.asked_.add(y) } }); return k      // what is gathered for money leaves the stock alone, too
""","""    const was = pl.genes.slice(), k = this.mend(pl, z), g = pl.genes; for (const n of this.differ(was, g).fresh) { const x = g[n]; if (!x.h && (x.k === 'item' || x.k === 'do' && x.u[0] === 'have')) { const y = g[n] = { ...x, h: 1 }; if (this.asked_.has(x)) this.asked_.add(y) } } return k      // what is gathered for money leaves the stock alone, too
""")
r("""  mends(pl, z) {
""","""  /* what a fix has changed in a list of blocks: the places of the new ones and the blocks that are gone. Everything outside of the changed part is the same object at both ends, so thousands of blocks need no sets */
  differ(was, g) {
    let a = 0, m = was.length, n = g.length; while (a < m && a < n && was[a] === g[a]) a++; while (m > a && n > a && was[m - 1] === g[n - 1]) { m--; n-- }
    const old = new Set(), on = new Set(), fresh = [], lost = []; for (let i = a; i < m; i++) old.add(was[i]); for (let i = a; i < n; i++) { on.add(g[i]); if (!old.has(g[i])) fresh.push(i) } for (const x of old) if (!on.has(x)) lost.push(x); return { fresh, lost }
  }
  mends(pl, z) {
""")
open(p,'w').write(s)

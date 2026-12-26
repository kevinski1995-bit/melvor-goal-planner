# p52l: potions of a lower tier that the goal asks for are left by the blocks that would use them up (putby); the same lack hundreds of times at the same moment: give up
import sys
d = sys.argv[1].rstrip('/'); f = d + '/planner.js'; s = open(f).read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)
r("""      if (hit && this.brew(st, what) >= 0) { g.splice(k, 0,""", """      if (hit && this.brew(st, what) >= 0) { const e = this.putby(pl, k, G.items.filter(([i, q]) => st.items[i] < q - 1e-6 && this.brew(st, i) >= 0)); if (e >= 0) return e; g.splice(k, 0,""")
r("""  /* a potion of a lower tier can only be made until the mastery of its recipe opens the next one. How many more can come of it,""", """  /* Potions of a lower tier that the goal asks for ([item, how many], ..): once they were all there, but the blocks behind that moment used them up, and now their recipe gives the next tier. These blocks leave as many (b, the floor of the
     stock) and go on with the better potion; one that turns them into better ones goes, or brews those. Returns the first block that was changed, -1: none */
  putby(pl, k, list) {
    const g = pl.genes, S = pl.snap, gone = []; let first = k
    for (const [i, q] of list) {
      let h = Math.min(k, S.length - 1); while (h >= 0 && !(S[h][1].items[i] >= q - 1e-6)) h--; if (h < 0) continue      // (never there: bygone makes them)
      for (let j = h; j < k && S[j + 1]; j++) {
        const x = g[j]; if (!(S[j][1].items[i] - S[j + 1][1].items[i] > 1e-9)) continue
        if (x.k === 'do') { const b = x.b || NONE_; if (b.some(z => z[0] === i && z[1] > q - 1e-9)) continue; g[j] = { ...x, b: [...b.filter(z => z[0] !== i), [i, q]] } } else if (x.k === 'item' && x.i !== i) { if (this.brew(S[j][1], x.i) >= 0) gone.push(j); else g[j] = this.do(this.act(this.brews.get(x.i)[0]), ['have', x.i, x.n || 1]) } else continue
        if (j < first) first = j
      }
    }
    for (const j of [...new Set(gone)].sort((a, b) => b - a)) g.splice(j, 1); return first < k ? first : -1
  }
  /* a potion of a lower tier can only be made until the mastery of its recipe opens the next one. How many more can come of it,""")
r("""m = asked.get(id) || 0; asked.set(id, m + 1); this.tight = m > 3;""", """m = asked.get(id) || 0; asked.set(id, m + 1); this.tight = m > 3; if (m > 300 && m > 300 + 2 * (e.kind === 'goal' ? this.goal.items.length + this.goal.mxp.length + (this.goal.own || NONE_).length : 0)) { pl.why = e; return end(false) }""")
open(f, 'w').write(s); print('ok')

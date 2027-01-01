import sys
D=sys.argv[1]
p=D+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# Denkfehler 79: a money step was made longer by 96M GP for bank slots, with prayers, and its bones ran out. Going on without prayers was refused because of the Prayer experience that the plan would "lose": experience that nothing counted on, the step was
# not that long before. So 22'000 Magic Bones were bought for Slayer Coins, the coins were earned with prayers that needed bones again, and so on for up to fourteen rounds
r("e.spare = l * Math.max(0, f - 1); e.side = this.forgone(a, r, r2, l, f) }","e.spare = l * Math.max(0, f - 1); e.side = this.forgone(a, r, r2, l, f); e.here = st }")
r("e.side = this.forgone(a, r, f, long, y) }","e.side = this.forgone(a, r, f, long, y); e.here = st }")
r("""  /* seconds to make up for that (z.side), as far as the plan this one is made from uses it later on */""","""  /* seconds to make up for that (z.side), as far as the plan this one is made from uses it later on: only what is missing then to what that plan had behind this block (a new or longer block brings experience that nothing counts on) */""")
r("""const t0 = pl.snap[z.k][0], end = B.snap[N][1].items; let t = 0; for (const [i, n] of z.side) { if (i < 0) { let k = B.at_; if (!k || k[0] !== t0) { let j = 0; while (j < N && B.snap[j][0] < t0) j++; k = B.at_ = [t0, j - 1] } this.goods(B); t += this.eased(B, k[1], -1 - i, n, true); continue } const o = m.get(i), q = n - end[i]; if (o !== undefined && q > 0 && B.snap[o][0] > t0) t += this.fairly(pl, st, i, q) } return t""",
"""const g = pl.genes, at = B.at ||= new Map(B.genes.map((x, n) => [x, n])); let j = at.has(g[z.k]) ? at.get(g[z.k]) + 1 : -1; if (j < 0) { let n = z.k + 1; while (n < g.length && !at.has(g[n])) n++; j = n < g.length ? at.get(g[n]) : N }
    const want = B.snap[j][1], now = z.here || st, end = B.snap[N][1].items; let t = 0; for (const [i, n] of z.side) {
      if (i < 0) { const y = Math.min(n, want.xp[-1 - i] - now.xp[-1 - i]); if (y > 0) { this.goods(B); t += this.eased(B, j - 1, -1 - i, y, true) } continue }
      const o = m.get(i), q = Math.min(n - end[i], want.items[i] - now.items[i]); if (o !== undefined && q > 0 && o >= j) t += this.fairly(pl, st, i, q) } return t""")
# money that is missing in large amounts: a way that is a twentieth quicker is worth a step of its own once that saves half an hour
r("""if (!(w * more > 1800 && w > 1.15 * Math.min(...m.map(y => y[1])))) {""","""const least = Math.min(...m.map(y => y[1])); if (!(w * more > 1800 && (w > 1.15 * least || w > 1.05 * least && (w - least) * more > 1800))) {""")
open(p,'w').write(s)

# p85a (31.12.): Denkfehler 57: in a plan of a running game that is made over, a step that makes tablets (runes, bars ..) up to an XP value which is no level (a search let it end there) took over all the XP that the steps before it had missed, and asked for thousands of dear fish for it, or was replaced by a training that makes no tablets at all. Now it makes what the steps behind it need until more is made, the training behind it brings the XP
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
s = rd('planner.js')
r("  barren(pl, k) { const g = pl.genes, x = g[k]; if (!x) return false; if (x.b)", """  /* A plan of a running game that is made over: block k makes something for the blocks behind it and ends at an XP value that is neither a level nor a goal (a search let it end there). The blocks before it brought less XP than planned, now it has to bring that, too, and lacks something dear for it. What is needed of its product until more of it is made is enough, the training behind it brings the XP. Returns the shorter block or null */
  suffice(pl, k, st) {
    const x = pl.genes[k], B = pl.from, u = x.u; if (x.k !== 'do' || x.a === 'AGI' || u[0] !== 'xp' || !B || !(B.snap.length > B.genes.length)) return null; const s = u[1], v = u[2], N = B.genes.length; for (const L of [this.level(v - 3), this.level(v + 3)]) if (Math.abs(this.X(L) - v) < 3) return null
    if (!pl.genes.some((y, n) => n > k && y.k === 'do' && y.u[0] === 'xp' && y.u[1] === s && y.u[2] > v)) return null; const j = (B.at ||= new Map(B.genes.map((x, n) => [x, n]))).get(x), w = v - st.xp[s]; if (j === undefined || !(w > 0)) return null; const a = B.snap[j][1].items, b = B.snap[j + 1][1].items; let over = 1, used = false
    for (const i of this.mains(x.a)) { const m = b[i] - a[i]; if (!(m > 1e-6)) continue; let low = b[i]; for (let n = j + 1; n < N; n++) { const y = B.genes[n]; if (y.k === 'do' && y.a !== 'AGI' && this.act(y.a).kind !== 'combat' && this.mains(y.a).has(i)) break; const z = B.snap[n + 1][1].items[i]; if (z < low - 1e-6) used = true; low = Math.min(low, z) } over = Math.min(over, Math.max(0, low) / m) }
    if (!used || !(over > 0.2)) return null; const to = st.xp[s] + Math.max(1, 1.02 * (1 - over) * w); return { ...x, u: ['xp', s, to] }
  }
  barren(pl, k) { const g = pl.genes, x = g[k]; if (!x) return false; if (x.b)""")
r("""      case 'item': {
        if (z.diet > 1800""", """      case 'item': {
        if (this.fresh_ && g[k] && amt * Math.min(BIG, this.unit(what)) > 600) { const y = this.suffice(pl, k, st); if (y) { g[k] = y; return k } }
        if (z.diet > 1800""")
wr('planner.js', s)

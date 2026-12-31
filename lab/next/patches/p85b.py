# p85b (31.12.): Denkfehler 58: steps that make tablets, runes or bars for later steps end at an XP value that is no level (a search let them end there). Planned again in the middle of the game with a little more XP than thought they made fewer tablets, and the cooking behind them brought 290'000 Summoning XP less. For the player (the plan that is sent) they end with the number of pieces: it plays the same, and keeps its purpose
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
s = rd('search.js')
r("""  /* the same plan, but every step names only the potion and the tablets that are there when it begins:""", """  /* Some steps make what later steps use (tablets, runes, bars), but end at an XP value that is neither a level nor a goal, because a search let them end there. For the player they end with the number of pieces: the plan plays the same, but planned again in the middle of the game, with a little more or less XP than
     thought, it still makes what the steps behind it use, and the training behind it brings the XP */
  pieced(p) {
    const N = p.genes.length, S = p.snap, g = p.genes, to = new Map(), memo = this.pieced_ ||= new WeakMap(), no = this.unpieced_ ||= new WeakSet(); if (!(S.length > N)) return p; const old = memo.get(p); if (old) return old
    const level = (s, v) => [this.level(v - 3), this.level(v + 3)].some(L => Math.abs(this.X(L) - v) < 3) || this.goal.xp.some(z => z[0] === s && Math.abs(z[1] - v) < 3)
    g.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'xp' || x.tl || no.has(x) || level(x.u[1], x.u[2])) return; const a = S[k][1].items, b = S[k + 1][1].items; let i = -1, m = 1, used = 0; for (const z of this.mains(x.a)) if (b[z] - a[z] > m) { i = z; m = b[z] - a[z] }      // (what it makes the most of)
      if (i < 0) return; for (let j = k + 1; j < N; j++) { const u = S[j][1].items[i], v = S[j + 1][1].items[i]; if (v > u + 1e-6 && g[j].k === 'do' && g[j].a !== 'AGI' && this.mains(g[j].a).has(i)) break; if (v < u && p.uses[j] && p.uses[j].includes(i)) used += u - v }
      if (used > 0.5 * m) to.set(k, ['have', i, b[i] - (x.h ? this.heldof(S[k][1], i) : 0)]) })      // (used, not sold, before more of it is made)
    const slims = this.slims, given = this.given_; this.slims = false; this.given_ = true; let q = p; const go = L => { if (!L.length) return; const r = this.clone(q); r.genes = q.genes.map((x, k) => L.includes(k) ? { ...x, u: to.get(k) } : x); let ok = false; try { this.simulate(r, L[0], q.T + 60); ok = Math.abs(r.T - q.T) < 1 && r.genes.length === q.genes.length } catch (e) { if (!(e instanceof Short)) throw e } if (ok) q = r; else if (L.length > 1) { const h = L.length >> 1; go(L.slice(0, h)); go(L.slice(h)) } else no.add(g[L[0]]) }
    try { go([...to.keys()]) } finally { this.slims = slims; this.given_ = given } memo.set(p, q); return q
  }
  /* the same plan, but every step names only the potion and the tablets that are there when it begins:""")
wr('search.js', s)
s = rd('core.js')
r("""      this.seeded_ = this.asked_ = """, """      this.pieced_ = this.unpieced_ = this.seeded_ = this.asked_ = """)
wr('core.js', s)

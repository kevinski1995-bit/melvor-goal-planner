# p84i (31.12.): Denkfehler 42 again: in 'Herblore 99 + Cooking 99 + Runecrafting 80' 18 h of Runecrafting came after the last brew, and `whilst` could not use them: the waits (stored plans) ran for a TIME, so nothing got shorter when the plots had longer. Now the waits go out and the repair puts in what is still missing (453 h instead of 459, 1.5 s). `dregs`: also for waits that run for a time
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('search.js')
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
r("""          const z = this.clone(q); z.genes = [...g.slice(0, w), ...moved, ...g.slice(w).filter((x, k) => !M.has(w + k))]; if (this.repair(z, best.T - 60, w, 200) && this.score(z) < this.score(best) - 60) { best = z; on = true; break }
""", """          const out = W.some(k => k >= w && g[k].u[0] === 'sec'), z = this.clone(q); z.genes = [...g.slice(0, w), ...moved, ...g.slice(w).filter((x, k) => !M.has(w + k) && !(out && W.includes(w + k)))]; if (this.repair(z, best.T - 60, w, 200) && this.score(z) < this.score(best) - 60) { best = z; on = true; break }      // (waits that run for a time go out: the repair puts in what is still missing)
""")
r("i = x.u[0] === 'have' ? x.u[1] : -1, A = S[w][1], D = S[w + 1][0] - S[w][0]; if (i < 0) return null", "i = x.u[0] === 'have' ? x.u[1] : x.u[4], A = S[w][1], D = S[w + 1][0] - S[w][0]")
wr('search.js', s)

# p84l: Denkfehler 47 (31.12.): the money of a goal (10'000'000 GP) was earned in a block with the end 'goal' where the rest of the plan stood when it was put in, in front of a stored plan that brings far more on the way (Herblore 88 + 10M GP + Fletching 80 + Attack 70: 18 h with the Marauder at 70 h, 27M GP from the Merchant behind it).
# In the middle of a plan such a block is one for money like any other (payers, vend and idle look only at those), as large as what is bought behind it needs; what the goal still lacks is earned at the end
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('search.js')
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
r("""  excess(p, secs = 5) {""", """  /* The GP of a goal come last: a block that earns them in the middle of a plan becomes one for money that makes only what is bought behind it, and what is still missing at the end is earned there (tried once for a plan of about this length) */
  goldlast(p, end) {
    const G = this.goal, N = p.genes.length, S = p.snap; if (!(G.gp > 0) || !(S.length > N)) return p; const F = S.map(z => this.funds(z[1])), no = this.lasts_ ||= new WeakMap()
    for (let k = 0; k < N - 1 && Date.now() < end; k++) {
      const x = p.genes[k]; if (x.k !== 'do' || x.u[0] !== 'goal' || !(S[k + 1][0] - S[k][0] > 60) || !(F[k] < G.gp - 1) || !(F[k + 1] > G.gp - 1) || no.get(x) < 1.03 * p.T) continue; let more = 0, low = Infinity; for (let j = k + 1; j < N; j++) { more += Math.max(0, F[j + 1] - F[j]); low = Math.min(low, F[j + 1]) } if (!(more > 1e3)) continue
      const need = F[k + 1] - Math.max(0, low - 1), q = this.clone(p); q.genes = [...p.genes.slice(0, k), ...(need > F[k] + 1 ? [{ ...x, u: ['gp', 0, need] }] : []), ...p.genes.slice(k + 1), { ...x }]; if (this.repair(q, 1.004 * p.T + 60, k, 200)) return q; no.set(x, p.T)
    } return p
  }
  excess(p, secs = 5) {""")
r("""    const end = Date.now() + 1000 * secs, no = new Set(), stat = this.exceeded = { from: p.T, tried: 0, ok: 0 }, less = L => {""", """    const end = Date.now() + 1000 * secs, no = new Set(), stat = this.exceeded = { from: p.T, tried: 0, ok: 0 }; p = this.goldlast(p, end); const less = L => {""")
wr('search.js', s)

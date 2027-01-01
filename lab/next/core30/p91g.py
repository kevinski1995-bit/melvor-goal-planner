# p91g.py <js folder>: Denkfehler 161, first part. The step for money right before a shortage of GP is only made longer when what it eats is there, too (812 Basic Bags for 27.9 h of work, because 0.29 h of Item Alchemy had brought 3.6M GP)
import sys
J=sys.argv[1]; p=J+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
r("""const s0 = pl.snap[k - 1], f = this.funds(st), made = f - this.funds(s0[1]); if (made > 0 && (amt - f) * (pl.snap[k][0] - s0[0]) <= 1800 * made) {""",
  """const s0 = pl.snap[k - 1], f = this.funds(st), made = f - this.funds(s0[1]); if (made > 0 && (amt - f) * (pl.snap[k][0] - s0[0]) + made * this.topup(s0[1], st, (amt - f) / made) <= 1800 * made) {""")
r("""      // (only a little more: no need to look for a better way)
        let l = this.justly(""","""      // (only a little more: no need to look for a better way)
        let l = this.justly(""")
r("""w = e ? e[1] : made > 0 ? (pl.snap[k][0] - t0) / made : 0; const least""","""w = e ? e[1] : made > 0 ? (pl.snap[k][0] - t0) / made + this.topup(s0, st, more / made) / more : 0; const least""")
r("""  mend(pl, z) {""","""  /* seconds to get what f times as much of a step would eat beyond what is left: a is the state before the step, b the one after it */
  topup(a, b, f) { let c = 0; const A = a.items, B = b.items; for (let i = 0; i < A.length; i++) { const q = A[i] - B[i]; if (!(q > 1e-6) || this.glove.has(i)) continue; const n = q * f - Math.max(0, B[i]); if (n > 1e-6) c += n * Math.min(1e7, this.unit(i)) } return c }
  mend(pl, z) {""")
open(p,'w').write(s); print('ok')
# second part: a step for money whose material runs out goes as far as that lasts, and the rest of the money comes in the quickest way
s=open(p).read()
r("""        if (g[k] && g[k].k === 'do' && g[k].a !== 'AGI') {      // what is missing costs far more than the same result in another way: change the block
""","""        if (g[k] && g[k].k === 'do' && g[k].u[0] === 'gp') { const y = this.rundry(pl, k, st, i, amt); if (y) { const M = pl.rundry_ ||= new Map(), id = g[k].a + '|' + i, n = M.get(id) || 0; if (n < 3) { M.set(id, n + 1); g.splice(k, 1, ...y[0]); return k } } }
        if (g[k] && g[k].k === 'do' && g[k].a !== 'AGI') {      // what is missing costs far more than the same result in another way: change the block
""")
r("""  /* Block x of a plan that is made over lacks amt of item i (t seconds to get it), and most of what it uses up is there.""","""  /* Block k for money lacks amt of item i, of which it is made (Item Alchemy of 1'020 Basic Bags that the Merchant no longer brings): it goes as far as the material lasts. What is missing of the money then is asked for by what it pays for, and
     comes in the quickest way, if that costs less than more of the material (31 h at the Merchant for the bags, 12 h for the GP). Returns [blocks, seconds for the money] or null */
  rundry(pl, k, st, i, amt) {
    const x = pl.genes[k], a = x && x.k === 'do' && x.u[0] === 'gp' && x.a !== 'AGI' ? this.act(x.a) : null; if (!a || a.kind === 'combat' || a.kind === 'course' || !(a.inp || []).some(y => y[0] === i)) return null; const w = x.u[2] - this.funds(st), r = this.rec(st, a, x.c || 0, NOGEAR); if (!(w > 0) || !r || typeof r === 'string') return null
    let q = 0; for (const n of r.neg) if (r.it[n] === i) q -= r.iq[n]; const v = this.value(r); if (!(q > 0) || !(v > 0)) return null; const own = w / v, gone = amt / Math.max(amt, own * q), t = this.fairly(pl, st, i, amt); if (!(t > 300)) return null
    let c = Infinity; for (const z of this.src(st, 'gp')) if (z[0].key !== x.a && z[1] > 0 && z[1] * w * gone < c && !this.takes(st, z, i) && z[2].every(y => this.has(st, y))) c = z[1] * w * gone; c = Math.max(0, c - gone * own); if (!(c < 0.8 * t)) return null
    return [(1 - gone) * own > 20 ? [{ ...x, u: ['gp', x.u[1], this.funds(st) + 0.995 * (1 - gone) * w, ...x.u.slice(3)] }] : [], c]
  }
  /* Block x of a plan that is made over lacks amt of item i (t seconds to get it), and most of what it uses up is there.""")
open(p,'w').write(s); q=J+'/search.js'; s=open(q).read()
r("""} else { const c = P.toget(st, e); if (c < 0.5 * left) { left -= c; return false } } gone.push(name(y)); return true }""","""} else { const w = e.kind === 'item' ? P.rundry(pl, e.k, st, e.what, e.amt) : null, c = w ? w[1] : P.toget(st, e); if (c < (w ? 1 : 0.5) * left) { left -= c; return false } } gone.push(name(y)); return true }""")
open(q,'w').write(s); print('ok 2')

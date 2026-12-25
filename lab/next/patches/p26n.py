# p26n.py <js dir with p26m>: the price of something counts what lies there for it already (inputs that only later blocks for the same thing were to use)
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
a="  fairly(pl, st, i, n) { const t = this.now(st, i, n), B = this.close && pl.from; return B && B.snap.length > B.genes.length ? Math.min(t, n * this.costof(B, i)) : t }\n"; assert s.count(a)==1
b="""  fairly(pl, st, i, n) { let t = this.now(st, i, n); const B = this.close && pl.from; if (!B || !(B.snap.length > B.genes.length)) return t; t = Math.min(t, n * this.costof(B, i)); return t > 600 ? Math.min(t, this.atonce(pl, st, i, n)) : t }
  /* what the blocks from k on use up in the plan this one is made from, without those that make item i */
  heldby(pl, k, i) {
    const B = pl.from; let E = B.eats_; if (!E) { E = B.eats_ = new Map(); B.genes.forEach((z, n) => { const l = []; for (const j of B.uses[n] || []) { const q = B.snap[n][1].items[j] - B.snap[n + 1][1].items[j]; if (q > 1e-9) l.push([j, q]) } E.set(z, l) }) }
    const held = new Map(); for (let n = k; n < pl.genes.length; n++) { const z = pl.genes[n]; if (z.k === 'do' && (z.u[0] === 'have' ? z.u[1] : z.u[0] === 'sec' && z.u[3] === 'have' ? z.u[4] : -1) === i) continue; for (const [j, q] of E.get(z) || []) held.set(j, (held.get(j) || 0) + q) } return held
  }
  /* n pieces of item i made right here the way that plan makes them, with what lies here and is not spoken for: seconds */
  atonce(pl, st, i, n) {
    const B = pl.from, S = B.snap, l = B.cost_.by.get(i); if (!l) return Infinity; const k = pl.snap.length - 1, t0 = pl.snap[k][0]; let best = Infinity, held
    for (const m of l) { if (S[m][0] > t0 + 3600) break; const a = S[m][1], b = S[m + 1][1], y = b.items[i] - a.items[i], f = n / y; if (!(y > 1e-6)) continue; let s = f * (S[m + 1][0] - S[m][0] + Math.max(0, a.gp - b.gp) * B.cost_.gp[m]); if (s < best) for (const j of B.uses[m] || []) { const q = f * (a.items[j] - b.items[j]); if (j === i || !(q > 1e-9)) continue; held ||= this.heldby(pl, k, i); const w = q - Math.max(0, st.items[j] - (held.get(j) || 0)); if (w > 1e-6) s += w * this.costof(B, j) } if (s < best) best = s }
    return best
  }
"""
s=s.replace(a,b)
open(D+'/planner.js','w').write(s)

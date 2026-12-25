# p36b: estimate(): what a source takes in and gives is put into short lists of numbers first, rows whose costs have not changed are passed over, and the rounds end when nothing changes any more. The prices stay the same to the last bit
import sys
p = sys.argv[1] + '/planner.js'; s = open(p).read()
i = s.index("    for (let rnd = 0; rnd < 14; rnd++) {\n"); j = s.index("    for (const i of T.mine || []) ci[i]"); assert s.count("    for (let rnd = 0; rnd < 14; rnd++) {\n") == 1 and i < j
new = r"""    /* the rounds: prices follow from each other. What a source takes in and gives is written down as short lists of numbers first, since they are gone through up to fourteen times; one whose costs are the same as in the last round has nothing new to say, and
       once a whole round changes nothing the prices are final */
    const SG = T.signet, mat = this.mat, sell = this.sell, shelf = []; for (const [i, [, gp, q, rq, cost]] of this.shop) if (!mat[i] && !rq.some(z => z[0] === 1 && !this.has(st, z))) shelf.push([i, gp, q, cost, rq.filter(z => z[0] === 2)])
    const rows = R.map(([a, rq, r, nd, a5, q5]) => {
      const inn = [], out = [], marks = [], xp = []; for (const n of r.neg) if (n !== r.fd) inn.push(r.it[n], -r.iq[n]); let f = 0; for (let n = 0; n < r.iq.length; n++) if (r.iq[n] > 0) f += r.iq[n] * sell[r.it[n]]; for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) out.push(r.it[n], r.iq[n])
      if (a.perfect >= 0) { const q = this.item(r, a.perfect) + this.item(r, a.out[0][0]); if (q > 0) out.push(a.out[0][0], q) } for (const [i, q] of r.marks) marks.push(i, q); if (SG && r.rare > 0) out.push(SG[2], r.rare)
      if (!rq.some(q => q[0] === 1 || q[0] === 2)) { if (r.xp > 0) xp.push(a.skill, r.xp); for (const z of r.xp2) if (z[1] > 0) xp.push(z[0], z[1]) }
      return { a, rq, r, nd: nd || 0, pay: r.gp < 0 ? -r.gp : 0, inn, out, marks, xp, f: r.gp + f, a5, q5, w: -1, g: -1, tx: null, inp: -1, ma: -1 }
    })
    let hot = true; for (let rnd = 0; rnd < 14 && (hot || rnd < 6); rnd++) {
      hot = false; const less = (i, x) => { if (x < ci[i]) { ci[i] = x; hot = true } }
      for (const [i, gp, q, cost, rq] of shelf) { let c = 0, d = 0; for (const [j, x] of cost) c += ci[j] * x; for (const z of rq) d += ci[z[1]] * z[2] / 5; less(i, (1 + gp * Math.min(cg, 1e12) + c + d) / q) }
      for (const [i, l] of this.packs) for (const [j, x] of l) less(j, ci[i] / x); { let c = BIG; for (const [i, h] of T.food) c = Math.min(c, ci[i] / h); if (c !== cf) { cf = c; hot = true } } const tr = T.skills.map(() => [])
      for (const z of rows) {
        const rq = z.rq, I = z.inn; let inp = (z.nd ? z.nd * cf : 0) + (z.pay ? z.pay * cg : 0), ma = 0, ul = 0; for (let n = 0; n < I.length; n += 2) { const i = I[n], c = ci[i], m = mat[i] ? mat[i] * cg : BIG; inp += I[n + 1] * (m < c ? m : c) }
        for (let n = 0; n < rq.length; n++) { const q = rq[n], t = q[0]; if (t === 3) ma += q[2] * cm[q[1]]; else if (t === 0) ul += lt(q[1], q[2]); else if (t === 1) ul += 3600; else if (t === 2) ul += ci[q[1]] * q[2]; else if (t === 4) ul += T.boosts[q[1]].gp * cg } if (inp > 1e17 || ma > 1e15) continue
        if (z.a5) { less(T.coal, (1 + inp) * (1 + (ul + ma) / 3600) / z.q5); continue } const sec = 1 + inp, X = z.xp; ul += ma
        if (ul < 1e17) {
          const w = sec * (1 + ul / 3600); if (w !== z.w) {
            z.w = w; const O = z.out, M = z.marks; for (let n = 0; n < O.length; n += 2) { const x = w / O[n + 1]; if (x < ci[O[n]]) { ci[O[n]] = x; hot = true } } for (let n = 0; n < M.length; n += 2) { const x = w / M[n + 1]; if (x < cm[M[n]]) { cm[M[n]] = x; hot = true } }
            if (z.f > 0 && w / z.f < cg) { cg = w / z.f; hot = true } if (SG && w < 4) { if (z.g < 0) z.g = half(z.a, z.r) || 0; if (z.g > 0) less(SG[1], w / z.g) }      // (it comes by the second: a source that is four times as dear as the work alone is never the best)
          }
        }
        if (!X.length) continue; if (!z.tx || rq.length || z.inp !== inp || z.ma !== ma) {
          z.tx = []; z.inp = inp; z.ma = ma; for (let n = 0; n < X.length; n += 2) { const s = X[n]; let ou = ma, own = null; for (const q of rq) if (q[0] === 0) { if (q[1] !== s) ou += lt(q[1], q[2]); else own ||= q } else if (q[0] === 4) ou += T.boosts[q[1]].gp * cg; z.tx.push(s, [own ? own[2] : 0, sec * (1 + ou / 3600) / X[n + 1]]) }
        } const V = z.tx; for (let n = 0; n < V.length; n += 2) tr[V[n]].push(V[n + 1])
      }
      if (rnd === 5) teams(); for (const [l, x, r, nd, , , no] of team) { const w = (1 + inpOf(r, nd)) * (1 + no.reduce((t, q) => t + q[2] * cm[q[1]], 0) / 3600) / x; if (w < 1e15) tr[SM].push([l > st.xp[SM] ? l : 0, w]) }
      tr.forEach((l, s) => { if (!l.length) return; l.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let x0 = st.xp[s], t = 0, b = 0; const o = [[x0, 0]]; for (const [x, c] of l) { if (x > x0 && b) { t += (x - x0) * b; x0 = x; o.push([x0, t]) } if (!b || c < b) { if (x > x0 && !b) break; b = c } } if (b) o.push([Math.max(x0 + 1, this.xpt[98]), t + Math.max(1, this.xpt[98] - x0) * b])
        const p = tab[s]; let same = p.length === o.length; for (let n = 0; same && n < o.length; n++) if (p[n][0] !== o[n][0] || p[n][1] !== o[n][1]) same = false; if (!same) { tab[s] = o; hot = true } })
      if (!hot && rnd < 4) rnd = 4
    }
"""
s = s[:i] + new + s[j:]; b = "{ const g = half(a, r); if (g > 0) push(S.item, T.signet[1], [a, w / g,"; assert s.count(b) == 1
s = s.replace(b, "{ const g = w < 4 ? half(a, r) : 0; if (g > 0) push(S.item, T.signet[1], [a, w / g,")
open(p, 'w').write(s); print('ok')

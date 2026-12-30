# p66c.py <js folder> (after p66b): cleft takes along what asks for the levels of the steps it moves (the cape of Firemaking); tablets made of what lies in the bank and nobody needs later (athand)
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("const b = this.premature(p, S[W[0]][1].xp[SM]); p.genes.forEach((x, k) => { if (!W.includes(k) && !(b && b[1].has(x))) L.push(x) })","const b = this.premature(p, S[W[0]][1].xp[SM]), F = []; let sk = -1, lv = 0; if (b) { sk = this.act(p.genes[b[5]].a).skill; lv = S[b[5]][1].xp[sk] + 1 } const asks = x => { const rq = x.k === 'buy' ? this.T.boosts[x.g].reqs : x.k === 'item' ? this.shop.get(x.i)?.[3] : x.k === 'do' && x.a !== 'AGI' ? this.act(x.a).reqs : null; return !!rq && rq.some(q => q[0] === 0 && q[1] === sk && q[2] > lv) }; p.genes.forEach((x, k) => { if (W.includes(k)) return; if (b && (b[1].has(x) || k > b[5] && asks(x))) F.push(x); else L.push(x) })      // F: the long steps of that skill, and what asks for a level they bring (its cape)")
r("...[...b ? b[1] : []].map(x => { const c = this.act(x.a).combos?.[x.c || 0];","...F.map(x => { if (!b[1].has(x)) return x; const c = this.act(x.a).combos?.[x.c || 0];")
r("""  /* Block k with variant c, whose tablets cost more GP than there are, while""","""  /* Block k with variant c as far as its tablets can be made of what lies in the bank and nobody needs later (31'000 Oak Logs are 15'000 times Ent): after that it goes on without them. Tablets for which there is nothing like that are made for the whole block.
     The blocks for the place of block k, null: nothing like that */
  athand(p, k, c) {
    const T = this.T, SM = this.SUM, x = p.genes[k], [t0, st] = p.snap[k], D = p.snap[k + 1][0] - t0, a = this.tier(st, x.a); if (!(D > 1800) || a.kind === 'combat' || !a.combos || !a.combos[c]) return null
    const r0 = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, x.u)), r1 = this.rec(st, a, c, this.gearFor(st, a, c, x.u)); if (!r0 || !r1) return null; const v = x.u[0] === 'sec' ? 1 : this.worth(a, r1, x.u) / this.worth(a, r0, x.u), D1 = D / v; if (!(v > 0.5)) return null
    const free = i => { let m = Infinity; for (let n = k; n < p.snap.length; n++) m = Math.min(m, p.snap[n][1].items[i]); return Math.max(0, m - (this.keep[i] < 1e17 ? this.keep[i] : 0) - (this.gItem[i] ? BIG : 0)) }, l = []; let some = false
    for (const n of r1.neg) {
      const t = r1.it[n], use = -r1.iq[n]; if (this.tabOf.indexOf(t) < 0 || !(use > 0)) continue; const want = use * D1; let got = free(t); if (got > 0.98 * want) continue; const R = []
      for (const z of T.acts) { if (z.skill !== SM || z.kind !== 'artisan' || !z.out.length || z.out[0][0] !== t || !z.inp) continue; const rb = this.at(this.ctx(st, z, 0, []), st), q = rb ? this.item(rb, t) : 0; if (!(q > 0) || !z.reqs.every(y => y[0] === 2 || this.has(st, y))) continue; let m = Infinity, any = false; for (const [i] of z.inp) { const u = -this.item(rb, i) / q; if (!(u > 0) || this.mat[i] > 0) continue; any = true; m = Math.min(m, free(i) / u) } if (any && m > 0.05 * want) R.push([m, z]) }
      const all = R.reduce((s, z) => s + z[0], got); if (!(all > 0.15 * want)) { l.push({ k: 'have', t, n: want }); continue } some = true; for (const [m, z] of R.sort((y, z) => z[0] - y[0])) { if (got >= want) break; const q = Math.min(m * 0.999, want - got); got += q; l.push({ k: 'do', a: z.key, c: 0, p: 1, u: ['have', t, st.items[t] + Math.floor(got)] }) }
    } if (!some) return null
    const o = []; for (const y of l) if (y.k === 'do') o.push(y); else { const z = (this.src(st, 'item', y.t) || []).filter(z => z[1] < 1e9).sort((a, b) => a[1] - b[1])[0]; if (!z) return null; o.push(this.do(z, ['have', y.t, st.items[y.t] + Math.ceil(y.n)])) }
    return [...o, { ...x, c, e: 1 }]
  }
  /* Block k with variant c, whose tablets cost more GP than there are, while""")
r("for (const m of [0, 1, 2]) { const l = m === 0 ? this.ownwares(p, k, c) : m === 1 ? this.paying(p, k, c) : paid ? null : [{ ...x, c, e: undefined }]; if (!l) continue;","for (const m of long ? [0, 3, 1, 2] : [0, 1, 2]) { const l = m === 0 ? this.ownwares(p, k, c) : m === 3 ? this.athand(p, k, c) : m === 1 ? this.paying(p, k, c) : paid ? null : [{ ...x, c, e: undefined }]; if (!l) continue;")
open(f,'w').write(s); print('ok')

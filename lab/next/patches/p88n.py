"""p88n (Denkfehler 109): in a plan that is taken over, a step for Herblore lacked 485 of 20'700 Mantalyme, and the whole step went over to a potion from Poraxx, because the plots seemed to have room for it. They had none: later steps counted on the Poraxx that
stood there, and the plan then fetched 27'000 of them from the Merchant for 48 hours (Herblore 99 and Smithing 80, made over after 43 h: 349 instead of 314 h). What another potion takes from the plots is now reckoned with the harvests that the later steps count on."""
import sys
J=sys.argv[1]; p=J+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("  /* A way z to the result u (w of it) instead of one that lacks the herb i: are its own herbs there,","""  /* What came from the plots in plan B. l: one harvest after the other as they were asked for ([the one before, herb, pieces, ..]), n: how many of them before each block, of: herb -> block -> pieces (with what stood there at the start) */
  crops_(B) {
    let R = B.harvests_; if (R) return R; const N = B.genes.length, S = B.snap, l = [], of = new Map(), add = (i, k, q) => { let m = of.get(i); if (!m) of.set(i, m = new Map()); m.set(k, (m.get(k) || 0) + q) }; for (let o = S[N][1].fm ? S[N][1].fm.o : null; o; o = o[0]) l.push(o); l.reverse()
    const ix = new Map(l.map((o, n) => [o, n + 1])), n = S.map(z => z[1].fm && z[1].fm.o ? ix.get(z[1].fm.o) ?? -1 : 0); for (let k = 0; k < N; k++) { if (n[k] >= 0) for (let j = n[k]; j < n[k + 1]; j++) add(l[j][1], k, l[j][2]); const a = S[k][1].fm, b = S[k + 1][1].fm; if (a && b && a.d.length > b.d.length) { const left = new Set(b.d); for (const y of a.d) if (!left.has(y)) add(y[1], k, y[2]) } }
    return B.harvests_ = { l, n, of }
  }
  /* Pieces of item i that the plots brought in block k of plan B: nothing that the action there can take credit for */
  reaped(B, k, i) { if (this.farm === null || !this.leaf[i]) return 0; const m = this.crops_(B).of.get(i); return m ? m.get(k) || 0 : 0 }
  /* The blocks behind block k use herbs as they did in the plan this one is made from (out of the stock and from the plots, until the time they had them): seconds to get what is missing then if `uses` ([[herb, pieces], ..]) are taken now, beyond what
     is missing if `own` are */
  displaced(pl, k, st, uses, own) {
    const B = pl.from; if (this.farm === null || !st.fm || !uses.length || !B || !(B.snap.length > B.genes.length)) return 0; const R = this.crops_(B), N = B.genes.length, at = B.at ||= new Map(B.genes.map((x, n) => [x, n])), g = pl.genes; let j = k; while (j < g.length && !at.has(g[j])) j++; if (j >= g.length) return 0
    let E = R.eats; if (!E) { E = R.eats = []; const L = []; this.leaf.forEach((v, i) => { if (v) L.push(i) }); for (let n = 0; n < N; n++) { const a = B.snap[n][1].items, b = B.snap[n + 1][1].items; for (const i of L) { const q = a[i] - b[i] + this.reaped(B, n, i); if (Math.abs(q) > 1e-3) E.push([n, i, q, B.snap[n + 1][0]]) } } }      // (less than none: herbs that were stolen)
    const jo = at.get(g[j]), n0 = j === k ? jo + 1 : jo, rows = []; for (const z of E) if (z[0] >= n0 && rows.push(z) > 150) break; if (!rows.length) return 0
    const t0 = pl.snap[k][0], dt = t0 - B.snap[jo][0] + this.past, miss = l => { const s = this.copy(st), m = new Map(); for (const [i, q] of l) { if (s.items[i] < q) this.reap(s, i, q, t0 + this.past); s.items[i] = Math.max(0, s.items[i] - q) } for (const [, i, q, t] of rows) { if (q > s.items[i]) this.reap(s, i, q, t + dt); const y = q - s.items[i]; if (y > 1e-3) m.set(i, (m.get(i) || 0) + y); s.items[i] = Math.max(0, -y) } return m }
    const a = miss(uses); if (!a.size) return 0; const b = miss(own); let t = 0; for (const [i, q] of a) { const y = q - (b.get(i) || 0); if (y > 1) t += this.fairly(pl, st, i, y) } return t
  }
  /* seconds to get what later blocks lack once way z (from src) brings `part` of w of the result u, instead of block x or beside the rest of it: its herbs come from the stock and the plots, as far as free says (the rest is paid for) */
  uproots(pl, k, st, x, z, u, w, part = 1, free = null) {
    if (this.farm === null || !z[0].boost || z[0].kind === 'combat' || z[0].kind === 'course' || x.a === 'AGI') return 0; const of = (a, c, y) => { if (!a || !a.boost || a.kind === 'combat') return []; const r = this.rec(st, a, c, this.gearFor(st, a, c, u)), v = !r ? 0 : u[0] === 'xp' ? this.xpr(a, r, u[1]) : u[0] === 'have' ? this.item(r, u[1]) : r.mxp, o = []; if (v > 0) for (const n of r.neg) if (this.leaf[r.it[n]]) o.push([r.it[n], -r.iq[n] * y / v]); return o }
    const l = of(z[0], z[3] || 0, w * part).map(([i, q]) => [i, free ? Math.min(q, free(i)) : q]).filter(y => y[1] > 1); if (!l.length) return 0; const o = of(this.act(x.a), x.c || 0, w); return this.displaced(pl, k, st, part < 1 ? [...o, ...l] : l, o)
  }
  /* A way z to the result u (w of it) instead of one that lacks the herb i: are its own herbs there,""")
# recast: the cheapest way whose herbs take nothing from the later steps
r("const s = cost(a, c); if (s < low) { low = s; best = z } }\n    let how = null;","const s = cost(a, c); if (s < low) ways.push([s, z]) }\n    for (const [s, z] of ways.sort((a, b) => a[0] - b[0]).slice(0, 5)) { if (!(s < low)) break; const y = this.fresh_ ? s + this.uproots(pl, k, st, x, z, goal, w, 1, i => Math.max(0, grown(i) - (held.get(i) || 0))) : s; if (y < low) { low = y; best = z } }\n    let how = null;")
r("    let best = null, low = 0.7 * (own.kind === 'combat' ? this.fairly(pl, st, what, amt) : cost(own, x.c || 0)) - 300; if (!(low > 0)) return null; const was = low","    let best = null, low = 0.7 * (own.kind === 'combat' ? this.fairly(pl, st, what, amt) : cost(own, x.c || 0)) - 300; if (!(low > 0)) return null; const was = low, ways = []")
# the other way for a part of the block, or for all of it
r("if (!b || !(more < 0.8 * t) || !(more + this.besides(pl, st, x, b, u, w * gone) < 0.8 * t)) return null;","if (!b || !(more < 0.8 * t) || !(more + this.besides(pl, st, x, b, u, w * gone) + this.uproots(pl, pl.genes.indexOf(x), st, x, b, u, w, gone) < 0.8 * t)) return null;")
r("this.besides(pl, st, x, z[1], u, w, 0.3 * t - z[0]) <= 0)","this.besides(pl, st, x, z[1], u, w, 0.3 * t - z[0]) <= 0 && this.uproots(pl, k, st, x, z[1], u, w) <= 0.3 * t - z[0])")
# what a piece took in the plan of origin: without what came from the plots meanwhile
r("t += S[n + 1][0] - S[n][0]; y += b.items[i] - a.items[i]; if (a.gp > b.gp)","t += S[n + 1][0] - S[n][0]; y += b.items[i] - a.items[i] - this.reaped(B, n, i); if (a.gp > b.gp)")
r("if (j !== i && x > 1e-9) q.set(j, (q.get(j) || 0) + x) } }\n","if (j !== i && x > 1e-9) q.set(j, (q.get(j) || 0) + x) } } if (!(y > 1e-6)) { of.set(i, Infinity); continue }\n")
r("for (let j = 0; j < m.length; j++) { const y = b[j] - a[j]; if (y > 1e-3 && y / d > r[j]) { r[j] = y / d; m[j] = n } } }","for (let j = 0; j < m.length; j++) { let y = b[j] - a[j]; if (y > 1e-3 && this.leaf[j]) y -= this.reaped(B, n, j); if (y > 1e-3 && y / d > r[j]) { r[j] = y / d; m[j] = n } } }")
r("const a = S[m][1], b = S[m + 1][1], y = b.items[i] - a.items[i], f = n / y; if (!(y > 1e-6)) continue;","const a = S[m][1], b = S[m + 1][1], y = b.items[i] - a.items[i] - this.reaped(B, m, i), f = n / y; if (!(y > 1e-6)) continue;")
r("{ const y = b[j] - a[j]; if (!(y > 1e-3)) continue; const l = R.get(j);","{ let y = b[j] - a[j]; if (y > 1e-3 && this.leaf[j]) y -= this.reaped(B, k, j); if (!(y > 1e-3)) continue; const l = R.get(j);")
r("const a = S[k][1], b = S[k + 1][1], y = b.items[i] - a.items[i]; let t = S[k + 1][0] - S[k][0] + Math.max(0, a.gp - b.gp) * g;","const a = S[k][1], b = S[k + 1][1], y = b.items[i] - a.items[i] - this.reaped(B, k, i); let t = y > 1e-6 ? S[k + 1][0] - S[k][0] + Math.max(0, a.gp - b.gp) * g : Infinity;")
open(p,'w').write(s)

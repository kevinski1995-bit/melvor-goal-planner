# p26e.py <js dir with p26d>: recast: a changed plan lacks something dear for a block: the same result in the cheapest way with what lies there and is not spoken for
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("{ g[k] = { ...g[k], e: 1 }; return k }      // (it goes on without: less is lost than it takes to get more of it)\n",
    "{ g[k] = { ...g[k], e: 1 }; return k }      // (it goes on without: less is lost than it takes to get more of it)\n        if (this.close && this.pulled_ && g[k] && this.fairly(pl, st, what, amt) > 600) { const y = this.recast(pl, k, st); if (y) { g[k] = y; return k } }\n")
a="  /* seconds for n pieces of item i now; a changed plan"; assert s.count(a)==1
s=s.replace(a,"""  /* Block k lacks something dear. All the ways to the same result, with what lies there and is not spoken for: the plan this one is made from knows what the blocks behind it use up. Returns the block with a way that is clearly cheaper than its own, or null */
  recast(pl, k, st) {
    const x = pl.genes[k], B = pl.from; if (x.k !== 'do' || x.a === 'AGI' || x.h || x.u[0] !== 'have' && x.u[0] !== 'xp' || !B || !(B.snap.length > B.genes.length)) return null; const [kind, to, end] = x.u, id = 'way' + kind + to + '@' + Math.round(end), w = end - (kind === 'have' ? st.items[to] : st.xp[to]); if (!(w > 0) || this.pulled_.has(id + '2')) return null
    let E = B.eats_; if (!E) { E = B.eats_ = new Map(); B.genes.forEach((z, n) => { const l = []; for (const i of B.uses[n] || []) { const q = B.snap[n][1].items[i] - B.snap[n + 1][1].items[i]; if (q > 1e-9) l.push([i, q]) } E.set(z, l) }) }
    const held = new Map(); for (let n = k + 1; n < pl.genes.length; n++) for (const [i, q] of E.get(pl.genes[n]) || []) held.set(i, (held.get(i) || 0) + q); this.costof(B, to); const N = B.genes.length; let j = 0; const t0 = pl.snap[k][0]; while (j < N - 1 && B.snap[j + 1][0] < t0) j++; const wage = B.cost_.gp[j]
    const cost = (a, c) => { const r = this.rec(st, a, c, this.gearFor(st, a, c, x.u)), v = !r ? 0 : kind === 'have' ? this.item(r, to) : this.xpr(a, r, to); if (!(v > 0)) return Infinity; const t = w / v; let s = t - Math.min(0, r.gp) * t * wage; for (const z of r.neg) { const i = r.it[z], m = -r.iq[z] * t - Math.max(0, st.items[i] - (held.get(i) || 0)); if (m > 0) s += this.mat[i] ? m * this.mat[i] * wage : this.fairly(pl, st, i, m) } return s }
    const own = this.tier(st, x.a); if (own.kind === 'combat') return null; let best = null, low = 0.7 * cost(own, x.c || 0) - 300; if (!(low > 0)) return null; const was = low
    for (const z of this.ready(st, this.src(st, kind === 'have' ? 'item' : 'xp', to))) { const a = z[0], c = z[3] || 0; if (a.kind === 'combat' || a.key === 'AGI' || a.key === x.a && c === (x.c || 0) || !z[2].every(q => this.has(st, q))) continue; const s = cost(a, c); if (s < low) { low = s; best = z } } if (!best) return null
    this.pulled_.add(this.pulled_.has(id + '1') ? id + '2' : this.pulled_.has(id) ? id + '1' : id); if (process.env.WAYS) console.log('   way', x.a, x.c || 0, 'for', this.T.items[to] || to, w.toFixed(0), (was / 0.7).toFixed(0), '->', best[0].key, best[3] || 0, low.toFixed(0)); return this.do(best, x.u, x)
  }
"""+a)
open(D+'/planner.js','w').write(s)

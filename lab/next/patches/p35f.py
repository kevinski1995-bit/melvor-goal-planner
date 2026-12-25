# p35f: which bones for a fight with prayers (planner.js, lack): kinds that are far dearer by a quick estimate are not worked out
import sys
d = sys.argv[1]; s = open(f'{d}/planner.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
rep("const b = T.bonepts.map(([i, h]) => [now(i, Math.max(1, r.pp * rest / this.bonePt[i])), i]).filter(z => z[0] < 1e16); if (!b.length)",
    "const n = i => Math.max(1, r.pp * rest / this.bonePt[i]), b = []; if (this.lends) for (const [i] of T.bonepts) b.push([now(i, n(i)), i]); else { let top = Infinity; for (const [x, i] of T.bonepts.map(([i]) => [this.roughly(st, i, n(i)), i]).sort((x, y) => x[0] - y[0])) { if (x > 4 * top) break; const t = now(i, n(i)); if (t < 1e16) { b.push([t, i]); top = Math.min(top, t) } } } for (let k = b.length - 1; k >= 0; k--) if (!(b[k][0] < 1e16)) b.splice(k, 1); if (!b.length)")
a = "  /* seconds to get n of item i with what is there now */"
rep(a, '''  /* about the same as `now`, a hundred times as fast: the fights that can give it only by their quick estimate */
  roughly(st, i, n) { const S = this.live(st); if (!this.byItem) this.sources(S, 'item', -1); let t = this.shop.has(i) ? this.recipe(st, i, n) : BIG, v = 0; for (const [p, x] of this.bundles(i)) t = Math.min(t, this.recipe(st, p, Math.ceil(n / x))); for (const z of this.src_.item.get(i) || []) t = Math.min(t, z[1] * n + this.ulock(st, z[2])); for (const a of this.byItem.get(i) || []) v = Math.max(v, this.quick(S, a, false, i)); return v > 0 ? Math.min(t, n / v + (i === this.T.pp && !(st.items[this.neck] > 0.5) ? this.unit(this.neck) : 0)) : t }      // (points right from a fight: only with the necklace for it)
''' + a)
open(f'{d}/planner.js', 'w').write(s); print('ok')

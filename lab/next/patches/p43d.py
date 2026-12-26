# p43d.py <js dir>: `campaign` counts what else the present foe drops and a later step uses (materials, gear that later fights wear)
import sys
D = sys.argv[1]; f = D + '/search.js'; s = open(f, encoding='utf8').read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
r("      if (F.length > 12) { F.sort((a, b) => b.t - a.t); F.length = 12; F.sort((a, b) => a.k - b.k) }\n",
"""      if (F.length > 12) { F.sort((a, b) => b.t - a.t); F.length = 12; F.sort((a, b) => a.k - b.k) }
      { const l = S[N][1].items.slice(), at = new Map(F.map(o => [o.k, o])); for (let k = N - 1; k >= 0; k--) { const o = at.get(k), it = S[k + 1][1].items; for (let i = 0; i < l.length; i++) if (it[i] < l[i]) l[i] = it[i]; if (o) o.rest = l.slice() } }      // (what is never used of the stock after the fight)
""")
r("o.cc = C ? Math.min(0.4, Math.max(0.05, 0.7 * this.unit(C))) : 0; this.priced(was); if (late()) return p\n      }\n",
"""o.cc = C ? Math.min(0.4, Math.max(0.05, 0.7 * this.unit(C))) : 0
        o.lost = new Map(); const i0 = st.items, i1 = S[k + 1][1].items; for (let i = 0; i < i0.length; i++) {      // what else it drops and a later step uses: pieces and seconds per piece
          const d = i1[i] - i0[i]; if (!(d > 0) || i === C || this.foodHeal[i] > 0 || bone.has(i)) continue; const e = gear.get(i), n = e !== undefined && !(i0[i] >= 1) && F.some(y => y.k > k && this.worn(S[y.k][1]).includes(e)) ? 1 : Math.min(d, d - o.rest[i]), c = n > 0 ? this.unit(i) : 0
          if (n * c > 1) o.lost.set(i, [n, Math.min(c, t / n)])
        }
        this.priced(was); if (late()) return p
      }
""")
r("const drop = [], meals = []; for (let n = 0; n < r.n; n++) { const i = r.it[n], v = r.iq[n], e = gear.get(i); if (!(v > 0)) continue;",
  "const drop = [], meals = [], gets = []; for (let n = 0; n < r.n; n++) { const i = r.it[n], v = r.iq[n], e = gear.get(i); if (!(v > 0)) continue; if (o.lost.has(i)) gets.push([i, v]);")
r("c: this.item(r, C), b: bn, p: r.pp || 0, drop } }", "c: this.item(r, C), b: bn, p: r.pp || 0, drop, gets } }")
r("let s = b.s + z0.f - z.f, m = b.m + z.c - z0.c, h = b.b + z.b - z0.b, c = 0;",
  "let s = b.s + z0.f - z.f, m = b.m + z.c - z0.c, h = b.b + z.b - z0.b, c = 0; if (n) for (const [i, [q, u]] of o.lost) { const y = z.z.gets.find(y => y[0] === i), v = q / w.n - (y ? y[1] * z.u : 0); if (v > 0) c += v * u }")
r("'bones', w.old.b | 0, z.b | 0,", "'bones', w.old.b | 0, z.b | 0, 'lost', ((B[0].l[i] ? [...o.lost.values()].reduce((t, z) => t + z[0] * z[1], 0) / w.n : 0) / 3600).toFixed(2),")
open(f, 'w', encoding='utf8').write(s); print('ok')

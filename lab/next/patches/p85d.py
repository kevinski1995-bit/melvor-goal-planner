#!/usr/bin/env python3
"""p85d.py <js folder>: Denkfehler 60. What a later step asks for is planted in earlier gaps of the plots as well, but there it counted with the mastery (herbs and seeds that come back) of the last harvests, and with seeds that were
in the ground already: when a herb brings more seeds than it needs, the list `since when there are how many seeds` was left as it was before. Now: the seeds that come back are those of the mastery at that time (`by`: how many harvests
the requests before have ripe by then), and the list holds what is free at each time for whoever comes next: the least that is left from then on."""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('core.js',[
 ("top = t + 1e-6; this.tended(z, n0 + 1); const b0 = z.B[n0], y1 = z.Y[n0] + want; let k = 0, r = 0, e = 0,",
  "top = t + 1e-6; this.tended(z, n0 + 1); const b0 = z.B[n0], y1 = z.Y[n0] + want, W = [], late = m.v && m.v[z.j] ? m.v[z.j][1] : 0; let U = 0, k = 0, r = 0, e = 0,"),
 ("while (r < k && ends[r] <= now + 1e-6) r++; if (Math.min(L[e + 1], a) - z.B[n0 + r] + b0 - z.per * (k - r) >= z.per - 1e-6) break;",
  "while (r < k && ends[r] <= now + 1e-6) { const q = (ends[r] < late ? Math.min(n0, this.gathered_(m.v[z.j], ends[r])) : n0) + r; U += z.B[q + 1] - z.B[q]; r++ } if (Math.min(L[e + 1], a) - U - z.per * (k - r) >= z.per - 1e-6) break;"),
 ("const y = now + z.S[n0 + k]; if (n >= N",
  "const y = now + z.S[(now < late ? Math.min(n0, this.gathered_(m.v[z.j], now)) : n0) + k]; if (n >= N"),
 ("x[n] = y; ends.push(y); k++; if (now < lo) lo = now; if (y > hi) hi = y",
  "x[n] = y; ends.push(y); k++; W.push(now, Math.min(L[e + 1], a) - U - z.per * (k - r)); if (now < lo) lo = now; if (y > hi) hi = y"),
 ("    if (used < 0) s1[z.j] = this.regained(z, L, hi, -used, a); else { const o = s1[z.j] = []; for (let e = 0; e < L.length; e += 2) { const q = Math.min(L[e + 1], a) - used; if (q >= z.per - 1e-9 && !(o.length && q <= o[o.length - 1])) o.push(L[e], q) } }\n",
  "    s1[z.j] = this.unsown(z, L, W, hi, used, a); const v1 = m.v ? m.v.slice() : m.n.map(() => null), w = []; ends.sort((p, q) => p - q); for (let q = 1, c = Math.min(k, 8); q <= c; q++) w.push(ends[Math.ceil(q * k / c) - 1]); v1[z.j] = [m.v && m.v[z.j], Math.max(late, hi), k, w]\n"),
 ("n: n1, s: s1, d: m.d, o: [m.o, i, got, k, lo, hi, t] }", "n: n1, s: s1, v: v1, d: m.d, o: [m.o, i, got, k, lo, hi, t] }"),
 ("  /* b more seeds of the herb z from the time t on, in its list l (see sprout).",
  """  /* harvests of a herb that are in by the time u, from the list of what was asked for so far (m.v: [before, the last one of all, harvests, when each eighth of them is ripe]) */
  gathered_(v, u) { let n = 0; for (; v; v = v[0]) { const w = v[3]; if (u >= w[w.length - 1]) { n += v[2]; continue } let c = 0; while (c < w.length && w[c] <= u) c++; n += v[2] * c / w.length } return Math.floor(n) }
  /* the list of seeds (see sprout) after k more harvests. W: when each was planted, and how many seeds were left then; from the last one's ripe time hi on, `used` are gone for good (less than none: more came back). At each time only
     what is left at all later ones, too, is free for others */
  unsown(z, L, W, hi, used, a) {
    const o = [], n = W.length, put = (t, q, all) => { const m = o.length; if (q < z.per - 1e-9 || m && !(q > o[m - 1] + 1e-9) || !all && m && q < 1.2 * o[m - 1]) return; if (m && o[m - 2] === t) o[m - 1] = q; else o.push(t, q) }; let low = Infinity; for (let e = n - 1; e > 0; e -= 2) W[e] = low = Math.min(low, W[e])
    let e = 0; for (; e < L.length && L[e] < W[0]; e += 2) put(L[e], Math.min(L[e + 1], a, low), true); for (let c = 0; c < n; c += 2) put(W[c], W[c + 1], false)
    while (e < L.length && L[e] <= W[n - 2]) e += 2; const v0 = e ? Math.min(L[e - 1], a) : 0; for (; e < L.length && L[e] < hi; e += 2) put(L[e], W[n - 1] + Math.min(L[e + 1], a) - v0, true)
    put(hi, (e ? Math.min(L[e - 1], a) : 0) - used, true); for (; e < L.length; e += 2) put(L[e], Math.min(L[e + 1], a) - used, true); return o
  }
  /* b more seeds of the herb z from the time t on, in its list l (see sprout)."""),
 ("return { of, base, start: { f, n: l.map(() => 0), s: l.map(() => []), d, o: null } }", "return { of, base, start: { f, n: l.map(() => 0), s: l.map(() => []), v: null, d, o: null } }"),
])
print('ok')

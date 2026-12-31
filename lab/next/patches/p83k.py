#!/usr/bin/env python3
"""p83k.py <js folder>: (on js83j) reap plants plot by plot, with the seeds that are in hand at that moment (those in the ground come back only with the harvest). The short cut of p83i let all plots go on where the stock had shrunk to a few seeds in between"""
import sys
D=sys.argv[1].rstrip('/')+'/'
s=open(D+'core.js').read()
a=s.index("    const want = need - st.items[i], L = z ? m.s[z.j] : [];"); b=s.index("    const got = z.Y[n0 + k] - z.Y[n0], used = z.B[n0 + k] - b0")
new=r'''    const want = need - st.items[i], L = z ? m.s[z.j] : [], N = m.f.length; if (!L.length || !(want > 1e-9) || !N) return st.items[i] > h + 1e-9
    const n0 = m.n[z.j], a = st.items[z.seed] - this.saved(z), x = m.f.slice(), ends = [], top = t + 1e-6; this.tended(z, n0 + 1); const b0 = z.B[n0], y1 = z.Y[n0] + want; let k = 0, r = 0, e = 0, now = Math.max(L[0], z.from), lo = Infinity, hi = 0      // plot by plot. k: harvests planted, r: of them ripe, e: seeds since then, now: when the next one is planted
    while (k < 5000 && z.Y[n0 + k] < y1) {
      let n = 0; for (let j = 1; j < N; j++) if (x[j] < x[n]) n = j; if (x[n] > now) now = x[n]; if (z.S.length < n0 + k + 2) this.tended(z, n0 + k + 64)
      while (now < top) { while (e + 2 < L.length && L[e + 2] <= now) e += 2; while (r < k && ends[r] <= now + 1e-6) r++; if (Math.min(L[e + 1], a) - z.B[n0 + r] + b0 - z.per * (k - r) >= z.per - 1e-6) break; now = Math.min(r < k ? ends[r] : Infinity, e + 2 < L.length ? L[e + 2] : Infinity) }      // no seed: until the next harvest, or until some come
      const y = now + z.S[n0 + k]; if (!(y <= top)) break; x[n] = y; ends.push(y); k++; if (now < lo) lo = now; if (y > hi) hi = y
    } if (!k) return st.items[i] > h + 1e-9
'''
s=s[:a]+new+s[b:]; open(D+'core.js','w').write(s)

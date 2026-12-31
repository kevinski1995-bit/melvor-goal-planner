#!/usr/bin/env python3
"""p78c (js/core.js): Farming grows while the plan runs: herbs that need a higher level (Pigtayle 70, Barrentoe 80) can be planted from the time on at which the plots have brought it, and so do plots that open later (F.more).
F.rate: experience per second of everything else that grows (0 if not given)"""
import sys
D=sys.argv[1]; n=0
def patch(name,l):
    global n; f=f'{D}/{name}'; s=open(f).read()
    for a,b,*c in l:
        c=c[0] if c else 1; assert s.count(a)==c,(name,s.count(a),a[:90]); s=s.replace(a,b); n+=1
    open(f,'w').write(s)
patch('core.js',[
 ("const HERBS = [","/* Farming experience of one herb, in that order */\nconst HERBXP = [9, 12, 16, 28, 35, 48, 69, 92]\nconst HERBS = ["),
 ("g.yield > 0 && g.ms > 0 && !(g.level > F.level))\n","g.yield > 0 && g.ms > 0), when = this.risen(F, l), late = g => g.level > F.level ? when(g.level) : 0\n"),
 ("of.set(g.i, { j, seed: g.seed,","if (late(g) < 2e7) of.set(g.i, { j, from: late(g), seed: g.seed,"),
 ("    const f = (on && F.free || []).map(x => Math.max(0, +x || 0)).sort((a, b) => a - b),","    const f = [...on && F.free || [], ...on && (F.free || []).length ? (F.more || []).filter(z => z[0] > F.level).map(z => when(z[0])).filter(t => t < 2e7) : []].map(x => Math.max(0, +x || 0)).sort((a, b) => a - b),"),
 ("  /* harvests of the herb z from its first one on:","""  /* seconds until Farming has a level, if the plots for herbs always grow what gives them the most experience, and everything else goes on as it does (F.rate: its experience per second). A tenth longer, for the seeds have to be there first */
  risen(F, l) {
    const X = this.T.xpt, at = new Map(), N = (F.free || []).length, h = l.map(g => ({ x: HERBXP[HERBS.indexOf(this.T.items[g.i].replace(/_Herb$/, ''))] || 0, L: g.level || 1, s: g.ms / 1000, y: g.yield / (5 + 0.4 * this.level(g.mxp || 0)), m: g.mxp || 0 })), rate = +F.rate || 0; let xp = Math.max(F.xp || 0, X[F.level - 1] || 0), t = 0, L = F.level
    for (let n = 0; n < 4000 && L < 85 && t < 2e7; n++) {
      let b = null, v = 0; for (const z of h) if (z.L <= L && N) { const M = this.level(z.m), w = z.x * z.y * (5 + 0.4 * M) / z.s; if (w > v) { v = w; b = z } } if (!b && !rate) break; const s = b ? b.s : 7200; t += s; xp += rate * s
      if (b) { const M = this.level(b.m), y = b.y * (5 + 0.4 * M) * (M >= 99 ? 1.2 : 1); xp += N * b.x * y; b.m += N * (10 + 2.4 * M) * s * y / 6000 } while (L < 99 && xp >= X[L]) at.set(++L, 1.1 * t)
    } return L => L <= F.level ? 0 : at.get(L) ?? Infinity
  }
  /* harvests of the herb z from its first one on:"""),
 ("const n0 = m.n[z.j], from = m.s[z.j], G =","const n0 = m.n[z.j], from = Math.max(m.s[z.j], z.from), G ="),
 ("  tilled(z, st) { const m = st.fm || this.farm.start; if (!m.f.length) return BIG;","  tilled(z, st) { const m = st.fm || this.farm.start; if (!m.f.length || z.from > (st.hr || 0) + 3600) return BIG;"),
])
print(n,'changes')

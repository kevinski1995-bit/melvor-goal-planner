#!/usr/bin/env python3
"""logic*.js: `farmed` (the herb plots at a cut) leaves plots that the plan does not use at that time not idle any more: they grow what gives the most experience, as SEMI Auto Farming and the mod do it, and as the forecast (risen) of the plan takes it. Without it every cut lost mastery and the plots at 75 and 85 came 20 to 32 h later than in the plan"""
import sys
for f in sys.argv[1:]:
    s = open(f).read()
    a = "  for (const z of of.values()) st.items[z.seed] = Math.max(0, st.items[z.seed]); const N = F.free.length"
    assert s.count(a) == 1, f
    s = s.replace(a, """  const idle = new Map(); let xpi = 0; {      // plots without a crop of the plan: what gives the most experience
    const XH = { Garum: 9, Sourweed: 12, Mantalyme: 16, Lemontyle: 28, Oxilyme: 35, Poraxx: 48, Pigtayle: 69, Barrentoe: 92 }, wx = n => XH[n.replace(/^.*:|_Herb$/g, '')] || 0, lvl = x => T.xpt.filter(y => y <= x).length, sh = M => (5 + 0.4 * M) * (M >= 99 ? 1.2 : 1), iv = [], crop = []
    for (const [s, i, q] of st.fm ? p.snap[0][1].fm.d : []) crop.push([s, q * wx(T.items[i]), i, 0]); for (const [, i, q, k, , , , pl] of rows) for (let c = 0; c < k; c++) { iv.push([pl[2 * c], pl[2 * c + 1]]); const z = of.get(i), n = k > 0 ? q / k : 0; crop.push([pl[2 * c + 1], n * wx(T.items[i]), i, z ? n * (pl[2 * c + 1] - pl[2 * c]) : 0]) }
    crop.sort((a, b) => a[0] - b[0]); const h = l.map(g => ({ i: g.i, x: wx(g.item), L: g.level || 1, s: g.ms / 1000, y: g.yield / sh(lvl(g.mxp || 0)), m: g.mxp || 0, a: 0 })), dt = Math.max(300, t / 400); xpi = Math.max(F.xp || 0, X(F.level)); let c = 0, M = F.level
    for (let u = 0; u < t; u += dt) { let b = 0; for (const [x, y] of iv) if (x <= u && y > u) b++; for (const x of F.free) if (x > u) b++; while (M < 99 && xpi >= X(M + 1)) M++; const w = Math.max(0, F.free.length + (F.more || []).filter(z => z[0] > F.level && when(z[0]) <= u).length - b), d = Math.min(dt, t - u); let o = null, v = 0; for (const z of h) if (z.L <= M) { const r = z.x * z.y * sh(lvl(z.m)) / z.s; if (r > v) { v = r; o = z } }
      xpi += (F.rate || 0) * d + w * v * d; if (o && w > 0) { const q = lvl(o.m), g = w * (P.farm.base + 2.4 * q) * d * o.y * sh(q) / 6000; o.m += g; o.a += g } while (c < crop.length && crop[c][0] <= u + d) { xpi += crop[c][1]; const z = h.find(z => z.i === crop[c][2]); if (z) z.m += (P.farm.base + 2.4 * lvl(z.m)) * crop[c][3] / 6000; c++ } }
    for (const z of h) if (z.a > 0) idle.set(z.i, z.a); while (L < 99 && xpi >= X(L + 1)) L++
  }
""" + a)
    a = "xp: Math.floor(near), ...F.rate"; assert s.count(a) == 1, f; s = s.replace(a, "xp: Math.floor(Math.max(near, Math.min(xpi, X(L + 1) - 1))), ...F.rate")
    a = "{ let x = g.mxp || 0; const M0 = lv(x), z = of.get(i), more ="; assert s.count(a) == 1, f; s = s.replace(a, "{ let x = (g.mxp || 0) + (idle.get(i) || 0); const M0 = lv(g.mxp || 0), z = of.get(i), more =")
    open(f, 'w').write(s); print(f, 'ok')

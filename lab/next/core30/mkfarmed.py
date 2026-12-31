#!/usr/bin/env python3
"""mkfarmed.py <logic*.js ..>: the test tool's view of the herb plots at a cut, crop by crop as the plan plants them (before: a linear share of every row, and the crops that stood there at the start were lost)"""
import sys,re
NEW = r'''const farmed = (P, p, st, t, F) => {
  const I = i => T.items.indexOf(i), l = F.grow.map(g => ({ ...g, i: I(g.item), seed: I(g.seed) })), when = P.risen(F, l), S = p.snap[p.genes.length][1].fm, rows = [], n0 = new Map(), n1 = new Map(), ready = [], of = P.farm.of; let L = F.level; while (L < 99 && when(L + 1) <= t) L++
  for (let o = S && S.o; o; o = o[0]) rows.push(o); rows.reverse(); const stand = (i, y, q) => ready.push([T.items[i], Math.max(1, Math.round(y - t)), Math.max(1, Math.round(q))])
  for (const [s, i, q, b] of st.fm ? st.fm.d : []) if (s <= t) { st.items[i] += q; if (of.get(i)) st.items[of.get(i).seed] += b } else stand(i, s, q)
  for (const [, i, , k, , , , pl] of rows) { const z = of.get(i), a = n0.get(i) || 0, had = st.fm ? st.fm.n[z.j] : 0; n0.set(i, a + k); P.tended(z, a + k + 1)      // had: harvests that the state counts already
    for (let c = 0; c < k; c++) { const n = a + c; if (n < had) n1.set(i, (n1.get(i) || 0) + 1); else if (pl[2 * c + 1] <= t) { n1.set(i, (n1.get(i) || 0) + 1); st.items[i] += z.Y[n + 1] - z.Y[n]; st.items[z.seed] -= z.B[n + 1] - z.B[n] } else if (pl[2 * c] <= t) { stand(i, pl[2 * c + 1], z.Y[n + 1] - z.Y[n]); st.items[z.seed] -= z.per } } }
  for (const z of of.values()) st.items[z.seed] = Math.max(0, st.items[z.seed]); const N = F.free.length + (F.more || []).filter(z => z[0] <= L).length, free = ready.map(z => z[1]).sort((a, b) => a - b); if (free.length > N) out('BAD farmed: more crops than plots', free.length, N); while (free.length < N) free.unshift(0)
  const lv = x => T.xpt.filter(y => y <= x).length, shape = M => (5 + 0.4 * M) * (M >= 99 ? 1.2 : 1), x0 = L > F.level ? X(L) : F.xp || X(L), t0 = L > F.level ? when(L) : 0, t1 = when(L + 1), near = isFinite(t1) && t1 > t0 ? x0 + Math.max(0, X(L + 1) - x0) * Math.min(0.99, (t - t0) / (t1 - t0)) : x0
  return { on: true, level: L, xp: Math.floor(near), ...F.rate ? { rate: F.rate } : {}, free, ready, more: (F.more || []).filter(z => z[0] > L), grow: l.map(({ i, seed, ...g }) => { let x = g.mxp || 0; const M0 = lv(x), z = of.get(i), more = (M, s, y) => { x += (P.farm.base + 2.4 * M) * s * y / 6000 }
    if (z) { for (const [w, s, q] of F.ready || []) if (I(w) === i && s <= t) { const M = lv(x); more(M, z.at(M).s, q) } for (let n = 0; n < (n1.get(i) || 0); n++) { const M = lv(x), { y, s } = z.at(M); more(M, s, y) } } return { ...g, seed: T.items[seed], mxp: Math.floor(x), yield: g.yield * shape(lv(x)) / shape(M0) } }) }
}
'''
HOOK = r'''  r('x[n] = y; ends.push(y); k++;', 'x[n] = y; ends.push(y); pl_.push(now, y); k++;'); r('const n0 = m.n[z.j], a = st.items[z.seed] - this.saved(z), x = m.f.slice(), ends = [],', 'const pl_ = [], n0 = m.n[z.j], a = st.items[z.seed] - this.saved(z), x = m.f.slice(), ends = [],'); r('o: [m.o, i, got, k, lo, hi, t]', 'o: [m.o, i, got, k, lo, hi, t, pl_]')      // when every crop is planted and ripe, for `farmed`
'''
for f in sys.argv[1:]:
    s=open(f).read(); n=len(re.findall(r'(?m)^const farmed = ',s)); assert n==1,(f,n)
    s,k=re.subn(r'(?ms)^const farmed = .*?^}\n',lambda m:NEW,s); assert k==1
    a='  if (process.env.RDBG) { r('; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,HOOK+a); open(f,'w').write(s); print(f,'ok')

# p57k: what a piece took in a plan (costof): things that are made of each other (runes for the bars that make the tools for the runes) were cut off at the first repetition, and what came out was kept. So the answer hung on which thing was asked for first (Beef 3.9 or 151 s), and the
# same change of a plan was mended well or not at all, depending on what had looked at the plan before. Now all that hang together are worked out at once, round after round, until nothing changes any more
import sys
D = sys.argv[1]
def sub(f, l):
    p = D + '/' + f; s = open(p, encoding='utf8').read()
    for a, b, *n in l:
        c = s.count(a); want = n[0] if n else 1
        if c != want: sys.exit(f'{f}: {c} times instead of {want}: {a[:90]}')
        s = s.replace(a, b)
    open(p, 'w', encoding='utf8').write(s)
sub('planner.js', [
  ("  costof(B, i, deep = 0) {\n", "  costof(B, i) {\n"),
  ("""    const v = c.of.get(i); if (v !== undefined) return v; if (deep > 8) return Infinity; let l = c.by.get(i); if (!l) { const n = this.soonest(B, i); if (n < 0) { c.of.set(i, Infinity); return Infinity } l = [n] } c.of.set(i, Infinity); let t = 0, y = 0
    for (const n of l) { const a = S[n][1], b = S[n + 1][1]; t += S[n + 1][0] - S[n][0]; y += b.items[i] - a.items[i]; if (a.gp > b.gp) t += (a.gp - b.gp) * c.gp[n]; for (const j of B.uses[n] || []) { const q = a.items[j] - b.items[j]; if (j !== i && q > 1e-9) { const p = this.costof(B, j, deep + 1); if (p < Infinity) t += p * q } } }
    c.of.set(i, t / y); return t / y
""", """    const v = c.of.get(i); if (v !== undefined) return v; const L = [i], on = new Set(L), of = c.of, way = []      // i and everything it is made of, as far as that is not known yet
    for (let k = 0; k < L.length; k++) {
      const i = L[k]; let l = c.by.get(i); if (!l) { const n = this.soonest(B, i); if (n < 0) { of.set(i, Infinity); continue } l = [n] } let t = 0, y = 0; const q = new Map(); for (const n of l) { const a = S[n][1], b = S[n + 1][1]; t += S[n + 1][0] - S[n][0]; y += b.items[i] - a.items[i]; if (a.gp > b.gp) t += (a.gp - b.gp) * c.gp[n]; for (const j of B.uses[n] || []) { const x = a.items[j] - b.items[j]; if (j !== i && x > 1e-9) q.set(j, (q.get(j) || 0) + x) } }
      for (const j of q.keys()) if (!on.has(j) && of.get(j) === undefined) { on.add(j); L.push(j) } way.push([i, t / y, [...q].map(([j, x]) => [j, x / y])]); of.set(i, t / y)
    }
    for (let r = 0; r < 12; r++) { let more = false; for (let k = way.length - 1; k >= 0; k--) { const [i, t, q] = way[k]; let s = t; for (const [j, x] of q) { const p = of.get(j); if (p < Infinity) s += p * x } if (s > 1.003 * of.get(i)) more = true; of.set(i, s) } if (!more) break }      // (what is made of each other: a few rounds are enough)
    return of.get(i)
"""),
])

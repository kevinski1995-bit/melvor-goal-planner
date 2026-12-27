#!/usr/bin/env python3
"""p57g.py <js dir>: useless looks at every purchase that nothing uses up: more gloves than the steps after it wear out, a skillcape or a trimmed helmet that nobody puts on, hides that are left at the end (all skills 90 bought two pairs of
Smithing and Cooking Gloves too many, all skills 99 a Woodcutting Skillcape for 1'000'000 GP)"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
a="""      const need = new Set(own); for (const g of own) if (B[g]) for (const a of B[g].anc) need.add(a); const l = []; for (let k = p.genes.length - 1; k >= 0; k--) { const x = p.genes[k]; if (x.k !== 'buy') continue;"""
b="""      // more gloves than the steps after them wear out, a skillcape or a trimmed helmet that nobody puts on, hides that are left at the end: all at once, or the halves of the list where that does not work out
      const g = p.genes, S = p.snap, last = new Map(), low = new Map(), over = [], extra = x => (x.k === 'glove' || x.k === 'item') && x.i !== undefined && !M.has(x) && !this.gItem[x.i] && !/^(pack|cleared|tasks|kills|pet|upgrade):/.test(this.T.items[x.i])
      for (const x of g) if (extra(x)) low.set(x.i, Infinity); if (low.size) { g.forEach((_, k) => { for (const i of p.uses[k] || []) last.set(i, k) }); for (let k = g.length - 1; k >= 0; k--) { const x = g[k], A = S[k + 1][1].items; for (const [i, v] of low) if (A[i] < v) low.set(i, A[i]); if (!extra(x)) continue; const i = x.i, got = A[i] - S[k][1].items[i]; if (got > 0 && low.get(i) < 0.999 * got || this.isgear(i) && S[k][1].items[i] < 0.5 && last.get(i) > k) continue; low.set(i, low.get(i) - Math.max(0, got)); over.push(x) } }
      const cut = l => { if (!l.length || Date.now() > end || without(l, 0)) return; if (l.length < 2) { if (!without(l, 3)) M.add(l[0]); return } const h = l.length >> 1; cut(l.slice(0, h)); cut(l.slice(h)) }; cut(over)
"""
assert s.count(a)==1; s=s.replace(a,b+a); open(f,'w').write(s); print('ok')

# p40h: a small step for money that eats or uses something up, with no other step for money before it, becomes one that needs nothing (first pass of clearing, in short goals, too)
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("const f = this.folded(p), few = q => this.folded(q).cut.size, small = q => this.specks(q).length; stat.folds = f.cut.size; if (f.cut.size) p = sweep(few, f.cut, f.set, x => x);",
  "const f = this.folded(p), few = q => { const z = this.folded(q); return z.cut.size + z.odd.size }, small = q => this.specks(q).length; stat.folds = f.cut.size + f.odd.size; if (stat.folds) p = sweep(few, f.cut, f.set, (x, k) => f.odd.has(k) ? plain(x, k) : x, f.odd);")
r("const sweep = (count, cut, set, change) => {      // all of them out at once; the plan that comes of it, or the one before\n      const from = Math.min(...cut, ...set.keys()),",
  "const sweep = (count, cut, set, change, odd = []) => {      // all of them out at once; the plan that comes of it, or the one before\n      const from = Math.min(...cut, ...set.keys(), ...odd),")
r("const n = z ? cut.size - count(z) : 0; return n > 0 && all(z) < all(p) + most * n ? z : p","const n = z ? cut.size + (odd.size || 0) - count(z) : 0; return n > 0 && all(z) < all(p) + most * n ? z : p")
r("const S = p.snap, G = p.genes, cut = new Set(), set = new Map(), at = new Map(), cash = [],","const S = p.snap, G = p.genes, cut = new Set(), odd = new Set(), set = new Map(), at = new Map(), cash = [],")
r("cut.add(k); continue } }\n        if (gp) cash.push([k, won / d]); continue\n","cut.add(k); continue } if (gp && !(this.simple([this.tier(s, x.a)]) && !(x.c > 0))) odd.add(k) }\n        if (gp) cash.push([k, won / d]); continue\n")
r("    } return { cut, set }\n","    } return { cut, set, odd }\n")
r("cut: the blocks that fall away; set: how far others go instead","cut: the blocks that fall away; set: how far others go instead; odd: small steps for money that eat or use something up and have none before them")
r("  grit(p) { return this.folded(p).cut.size + this.specks(p).length }","  grit(p) { const f = this.folded(p); return f.cut.size + f.odd.size + this.specks(p).length }")
r("S.dust = best; if (this.folded(best).cut.size) { const p = this.clearing(best, this.T.step, false)","S.dust = best; const f = this.folded(best); if (f.cut.size + f.odd.size) { const p = this.clearing(best, this.T.step, false)")
open(p,'w').write(s); print('p40h ok')

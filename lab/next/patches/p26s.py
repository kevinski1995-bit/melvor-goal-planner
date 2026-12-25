# p26s.py <js dir with p26r>: repairs of a changed plan: no fight for a material that an action makes as its own product, unless the old plan fought for it, too
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
a="{ const e = l.filter(y => y[0].kind !== 'combat'); if (e.length) l = e } const a = l.length ? this.choose(st, l, amt) : null"; assert s.count(a)==1
s=s.replace(a,"{ const e = l.filter(y => y[0].kind !== 'combat'); if (e.length) l = e } if (l.length > 1 && this.close && pl.from) l = this.unfought(pl.from, st, i, l); const a = l.length ? this.choose(st, l, amt) : null")
b="  /* seconds for n pieces of item i now; a changed plan"; assert s.count(b)==1
s=s.replace(b,"""  /* sources l of item i without the fights, where an action makes it as its own product: what a fight brings on the side is estimated far too high. Fights that plan B did for it stay */
  unfought(B, st, i, l) {
    if (!l.some(z => z[0].kind === 'combat') || !l.some(z => z[0].kind !== 'combat' && this.mains(z[0].key).has(i) && z[2].every(q => this.has(st, q)))) return l; const did = B.fought_ ||= new Set(B.genes.filter(x => x.k === 'do' && (x.u[0] === 'have' || x.u[0] === 'sec' && x.u[3] === 'have')).map(x => x.a + '|' + (x.u[0] === 'have' ? x.u[1] : x.u[4]))), o = l.filter(z => z[0].kind !== 'combat' || did.has(z[0].key + '|' + i)); if (l.of) o.of = l.of; return o
  }
"""+b)
open(D+'/planner.js','w').write(s)
s=open(D+'/planner.js').read()
a="  now(st, i, n) { if (this.T.mine?.includes(i))"; assert s.count(a)==1
s=s.replace(a,"  now(st, i, n, B = null) { if (this.T.mine?.includes(i))")
a="for (const z of this.src(st, 'item', i)) t = Math.min(t, z[1] * n + this.ulock(st, z[2])); return t }"; assert s.count(a)==1
s=s.replace(a,"for (const z of B ? this.unfought(B, st, i, this.src(st, 'item', i)) : this.src(st, 'item', i)) t = Math.min(t, z[1] * n + this.ulock(st, z[2])); return t }")
a="  fairly(pl, st, i, n) { let t = this.now(st, i, n); const B = this.close && pl.from; if (!B || !(B.snap.length > B.genes.length)) return t;"; assert s.count(a)==1
s=s.replace(a,"  fairly(pl, st, i, n) { const B = this.close && pl.from; let t = this.now(st, i, n, B && B.snap.length > B.genes.length ? B : null); if (!B || !(B.snap.length > B.genes.length)) return t;")
open(D+'/planner.js','w').write(s)

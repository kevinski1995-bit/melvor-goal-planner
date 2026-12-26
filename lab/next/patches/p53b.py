# p53b: `eaten` also sees fights that go on with another spell when a rune has run out, and blocks that go on without what has run out (e): more of it from before does not get past them
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
a="eaten(pl, q, i) { const x = pl.genes[q]; return x.k === 'do' && (x.u[0] === 'sec' || x.u[0] === 'empty') &&"
assert s.count(a)==1
s=s.replace(a,"eaten(pl, q, i) { const x = pl.genes[q]; return x.k === 'do' && (x.u[0] === 'sec' || x.u[0] === 'empty' || x.e || this.runes.has(i) && x.a !== 'AGI' && this.act(x.a).kind === 'combat') &&")
b="  /* does block q run until item i is used up? More of it from before does not get past that block */"
assert s.count(b)==1
s=s.replace(b,"  /* does block q run until item i is used up? More of it from before does not get past that block. The same for one that goes on without what has run out, and for a fight that takes another spell when its runes are gone */")
open(f,'w').write(s); print('ok')

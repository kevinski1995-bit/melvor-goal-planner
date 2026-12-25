# p26m.py <js dir with p26l>: what is put in for a place in the bank has nothing to do with the block that lacks it (a block for money made its goods "for itself")
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
a="    if (!this.apart(pl.genes[z.k])) return this.mend(pl, z)\n"; assert s.count(a)==1
s=s.replace(a,"    if (z.kind === 'bank' || !this.apart(pl.genes[z.k])) return this.mend(pl, z)\n")
open(D+'/planner.js','w').write(s)

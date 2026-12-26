# p40a: food for a new fight is made right before it when another block in between eats of the same kind (the pieces added to the earlier block went to that one, one by one, until the fixes were used up)
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
a="let p = e.k - 1; const at = B.at, l = pl.genes; while (p >= 0 && !at.has(l[p]) && !(l[p].k === 'do' && l[p].a === a.key && l[p].u[0] === 'have' && l[p].u[1] === i)) p--\n"
assert s.count(a)==1, s.count(a)
b="let p = e.k - 1; const at = B.at, l = pl.genes, S = pl.snap; while (p >= 0 && !at.has(l[p]) && !(l[p].k === 'do' && l[p].a === a.key && l[p].u[0] === 'have' && l[p].u[1] === i)) if (S[p + 1][1].items[i] < S[p][1].items[i] - 1e-9) p = -1; else p--      // (who eats of it in between would eat the new pieces, too)\n"
s=s.replace(a,b); open(p,'w').write(s); print('p40a ok')

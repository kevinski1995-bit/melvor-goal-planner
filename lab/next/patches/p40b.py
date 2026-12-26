# p40b: a fight that uses only what was made for it (h, or for money) gets food that it may eat: the new block carries h, too, and is measured by what the fight sees. (Its food went to the stock, the fight did not see it, one piece more was made each time until the fixes were used up)
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
a="const B = pl.from, [t, st] = pl.snap[e.k], g = pl.genes[e.k], N = B ? B.genes.length : 0, T = this.T;"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"const B = pl.from, [t, s0] = pl.snap[e.k], g = pl.genes[e.k], own_ = this.apart(g), st = own_ ? this.seen(s0) : s0, N = B ? B.genes.length : 0, T = this.T;")
a="!(l[p].k === 'do' && l[p].a === a.key && l[p].u[0] === 'have' && l[p].u[1] === i)) if (S[p + 1]"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"!(l[p].k === 'do' && l[p].a === a.key && l[p].u[0] === 'have' && l[p].u[1] === i && !own_ === !l[p].h)) if (S[p + 1]")
a="else l.splice(e.k, 0, this.do(a, ['have', i, st.items[i] + e.amt])); return true"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"else l.splice(e.k, 0, this.do(a, ['have', i, st.items[i] + e.amt], own_ ? { h: 1 } : undefined)); return true")
open(p,'w').write(s); print('p40b ok')

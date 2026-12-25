# p26y.py <js dir with p26x>: a dear potion only saves the work that was done for its material: what falls on the side elsewhere anyway saves nothing
import sys
D=sys.argv[1]
s=open(D+'/search.js').read()
a="if (q > 1e-9) { const c = this.costof(p, j); if (c < Infinity) mat += q * c } }"; assert s.count(a)==1
s=s.replace(a,"if (q > 1e-9) { const c = this.costof(p, j), l = p.cost_.by.get(j); if (c < Infinity && l) mat += c * Math.min(q, l.reduce((s, n) => n < k ? s + S[n + 1][1].items[j] - S[n][1].items[j] : s, 0)) } }")
open(D+'/search.js','w').write(s)
s=open(D+'/search.js').read()
a="const o = []; for (const [w, e] of steps) { if (w) o.push("; assert s.count(a)==1
s=s.replace(a,"const o = [{ k: 'ord', m }]; for (const [w, e] of steps) { if (w) o.push(")      # it comes first when the pool pays
open(D+'/search.js','w').write(s)

# p51h.py <js folder>: a pass over the fights that has just found something and is not through goes on before the next one has its turn
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
a="if (s < was * 0.9999) S.still = 0; else S.still += this.vied ? 1 : 0.5; if (s < was - 1e-6) p = q"
assert s.count(a)==1
s=s.replace(a,"if (s < was * 0.9999) { S.still = 0; if (!this.vied && s < was * 0.998) S.vie-- } else S.still += this.vied ? 1 : 0.5; if (s < was - 1e-6) p = q")
b="const [m, d] = W[S.vie = ((S.vie ?? (this.mate || 0) - 1) + 1) % W.length]"
assert s.count(b)==1
s=s.replace(b,"const [m, d] = W[S.vie = ((S.vie ?? (this.mate || 0) - 1) + 1 + W.length) % W.length]")
open(f,'w').write(s); print('p51h ok')

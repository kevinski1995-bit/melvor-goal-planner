# p25w.py <js dir with p25v>: vends: what the material of a block costs is at most what the plan itself spends on it; vend as a kind of work of grind
import sys
D=sys.argv[1]
s=open(D+'/search.js').read()
x="const open = k => rest[k] > 0 && this.toils(g[k])\n"; assert s.count(x)==1
s=s.replace(x,"const open = k => rest[k] > 0 && this.toils(g[k]), own = new Map(), made = i => { const y = own.get(i); return y ? 1.5 * y[0] / y[1] : BIG }; g.forEach((x, k) => { if (x.k !== 'do' || x.u[0] !== 'have') return; const i = x.u[1], n = S[k + 1][1].items[i] - S[k][1].items[i]; if (!(n > 0)) return; const y = own.get(i); if (y) { y[0] += len(k); y[1] += n } else own.set(i, [len(k), n]) })      // made: seconds a piece of item i takes in this plan (its own material counts as half of that). The prices of the start are far too high for what is made late\n")
x="work -= r0.iq[z] * this.price_(p, cost, r0.it[z], -r0.iq[z] * d);"; assert s.count(x)==1
s=s.replace(x,"work -= r0.iq[z] * Math.min(this.price_(p, cost, r0.it[z], -r0.iq[z] * d), made(r0.it[z]));")
import re
print('BIG' in s[:3000], re.findall(r"const \{[^}]*\} = require\('./(?:core|planner).js'\)",s)[:3])
open(D+'/search.js','w').write(s)

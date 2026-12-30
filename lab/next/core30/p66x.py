# debug only: harness tells what every attempt cost and brought (globalThis.HL)
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
a="const q = put(p, k, x, c, w0); for (const y of W)"; assert s.count(a)==1
s=s.replace(a,"const t0_ = Date.now(), T0_ = p.T, q = put(p, k, x, c, w0); if (globalThis.HL) globalThis.HL.push([Date.now() - t0_, w0, q ? T0_ - q.T : 0, x.a, this.act(x.a).combos ? this.act(x.a).combos[c].name || this.act(x.a).combos[c].tabs.map(z => this.T.items[z[0]].replace(/.*Familiar_/, '')).join('+') : c, k, dur(p, Math.min(k, p.genes.length - 1)), globalThis.HN_ || 0]); for (const y of W)")
open(f,'w').write(s); print('ok')

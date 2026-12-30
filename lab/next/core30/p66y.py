# debug only: harness tells what every attempt cost and brought (globalThis.HL), and how long its first parts took
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
a="const q = put(p, k, x, c, w0); if (q === undefined) continue; for (const y of W)"; assert s.count(a)==1
s=s.replace(a,"const t0_ = Date.now(), T0_ = p.T, q = put(p, k, x, c, w0); if (globalThis.HL) globalThis.HL.push([Date.now() - t0_, w0, q ? T0_ - q.T : q === undefined ? -3600 : 0, x.a, this.act(x.a).combos ? this.act(x.a).combos[c].name || this.act(x.a).combos[c].tabs.map(z => this.T.items[z[0]].replace(/.*Familiar_/, '')).join('+') : c, k, dur(p, Math.min(k, p.genes.length - 1)), globalThis.HN_ || 0]); if (q === undefined) continue; for (const y of W)")
a="const odds = this.odds_ ||= new Map(), kinds"; assert s.count(a)==1
s=s.replace(a,"if (globalThis.HL) console.log('     first parts', Date.now() - (globalThis.HT_ || 0), 'ms, left', end - Date.now(), 'behind', B ? (B.q.T / 3600).toFixed(1) + (B.cut ? ' cut' : '') : '-'); const odds = this.odds_ ||= new Map(), kinds")
a="this.leash = 0; this.wish_ = 0; try {"; assert s.count(a)==1
s=s.replace(a,"this.leash = 0; this.wish_ = 0; globalThis.HT_ = Date.now(); try {")
open(f,'w').write(s); print('ok')

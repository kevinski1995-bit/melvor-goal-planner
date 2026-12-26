# p55a.py <search.js>: idle: the first piece of a piece of gear counts as useful only when something after it wears it or is made of it (it always did, so gear that nobody wears any more stayed in the plans)
import sys
p=sys.argv[1]; s=open(p).read()
a="const val = k => { const s = p.snap[k][1]; return i < 0 ? F[k] ??= this.funds(s) : s.items[i] - Math.max(this.keep[i] < 1e17 ? this.keep[i] : 0, this.eqItem[i] || this.gearItem[i] ? 1 : 0) }; let j = N, low = Infinity"; assert s.count(a)==1
s=s.replace(a,"const one = i >= 0 && (this.eqItem[i] || this.gearItem[i]) && (this.goal.items.some(z => z[0] === i) || (last.size || p.uses.forEach((z, k) => { for (const y of z || []) last.set(y, k) }), last.get(i) > l[0])) ? 1 : 0      // (the first piece stays if anything after it wears it or is made of it)\n      const val = k => { const s = p.snap[k][1]; return i < 0 ? F[k] ??= this.funds(s) : s.items[i] - Math.max(this.keep[i] < 1e17 ? this.keep[i] : 0, one) }; let j = N, low = Infinity")
a="const N = p.genes.length, by = new Map(), out = [], F = []; p.genes.forEach((x, k) => { if (x.k !== 'do' || x.u[0] !== 'have'"; assert s.count(a)==1
s=s.replace(a,a.replace("out = [], F = [];","out = [], F = [], last = new Map();")); open(p,'w').write(s); print('ok')

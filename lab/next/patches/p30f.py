# p30f.py <js folder>: a new kind of work for long plans, remade: several blocks out at once, the rest on credit, repaired. loan can go on from what plan `old` has in common with it
import sys
d=sys.argv[1]; f=d+'/planner.js'; s=open(f).read()
a="  loan(genes, most = 1500) {\n    const B = this.plan(genes), close = this.close, due = this.due; let k = 0, ok = false;"; assert s.count(a)==1
s=s.replace(a,"  loan(genes, most = 1500, old = null, from = 0) {      // old: a plan that begins with the same blocks, up to block `from`\n    const same = p => { if (old) { p.snap = old.snap.slice(0, from + 1); p.logs = old.logs.slice(0, from); p.n = old.n.slice(0, from); p.uses = old.uses.slice(0, from) } return p }, B = same(this.plan(genes)), close = this.close, due = this.due; let k = old ? from : 0, ok = false;")
a="if (!ok || !(B.snap.length > B.genes.length)) return null; const p = this.plan(genes); p.from = B; return p"; assert s.count(a)==1
s=s.replace(a,"if (!ok || !(B.snap.length > B.genes.length)) return null; const p = same(this.plan(genes)); p.from = B; return p"); open(f,'w').write(s)
f=d+'/search.js'; s=open(f).read(); b=open('/tmp/m17/remade_block.js').read()
i=s.index("  quest(p, secs) {"); j=s.rindex("  /* ", 0, i); s=s[:j]+b+s[j:]
a="'vend', 'forgo', 'quest', 'banks',"; assert s.count(a)==1
s=s.replace(a,"'vend', 'forgo', 'quest', 'remade', 'banks',")
a="vend: [8, (p, s) => {"; assert s.count(a)==1
s=s.replace(a,"remade: [this.T.step ? 12 : Math.min(60, Math.max(12, 3e-6 * best.T)), (p, s) => this.remade(p, s)], vend: [8, (p, s) => {"); open(f,'w').write(s)

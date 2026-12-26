# phases.py <worker.js> <out worker.js>: lines with the clock at the beginning and end of amass, loan, the first attempt of refit, hail and post (where does the time to the first plan go?)
import sys,re
s=open(sys.argv[1]).read()
def wrap(name, sig):
    global s
    i=s.index('\n  '+sig); j=i+1
    s=s[:j]+f"  {name}(...z_) {{ const t_ = Date.now(), o_ = this.{name}_x(...z_); if (Date.now() - t_ > 700) console.log('PHASE {name}', ((t_ - globalThis.t0_) / 1000).toFixed(1), '->', ((Date.now() - globalThis.t0_) / 1000).toFixed(1)); return o_ }}\n"+s[j:].replace('  '+name+'(', '  '+name+'_x(', 1)
s="globalThis.t0_ ||= Date.now();\n"+s
for name,sig in (('amass','amass(lists, asks = null'),('loan','loan(genes, most = 1500'),('refit','refit(genes, secs'),('arrange','arrange('),('guided','guided(pl, e)'),('slimmer','slimmer('),('outset','outset(')):
    wrap(name,sig)
a="if (hail) { this.hail = null; hail(this.clone(pl)) }"
assert s.count(a)==1; s=s.replace(a,"if (hail) { this.hail = null; console.log('PHASE hail', ((Date.now() - globalThis.t0_) / 1000).toFixed(1), 'genes', pl.genes.length, 'fixes', n); hail(this.clone(pl)) }")
a="P.slims = slims; if (!plays) return;"
assert s.count(a)==1; s=s.replace(a,"P.slims = slims; console.log('PHASE post', stage, ((Date.now() - globalThis.t0_) / 1000).toFixed(1), plays, plays ? '' : chk.why.kind + ' ' + (T.items[chk.why.what] || chk.why.what) + ' ' + chk.why.amt + ' k ' + chk.why.k + ' of ' + chk.genes.length); if (!plays) return;")
a="log.push([l, fresh === near ? 1 : 0, temp, ok ? p.T : p.why.kind, w, (Date.now() - t) / 1000])"
assert s.count(a)==1; s=s.replace(a,a+"; console.log('PHASE attempt', ((t - globalThis.t0_) / 1000).toFixed(1), '->', ((Date.now() - globalThis.t0_) / 1000).toFixed(1), credit, ok, ok ? (p.T / 3600).toFixed(1) : p.why.kind)")
open(sys.argv[2],'w').write(s)

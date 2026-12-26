# p39e: a beginning is first made to fit as it is, half a second: what is a third behind the best one is dropped before anything is spent on it (fitout and two fits took up to nine seconds)
import sys
f = sys.argv[1] + '/search.js'; s = open(f).read()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
r("    for (const f of lists) {\n      this.lines = null; this.slotsBy = null; const t = Date.now(), g = typeof f === 'function' ? f() : f,", "    for (const f of lists) {\n      this.lines = null; this.slotsBy = null; if (l.length && f.raw) { const a = this.plan(this.stale(f.raw(), this.start_)), was = this.slims; this.slims = false; this.due = Date.now() + 3000; try { if (!this.repair(a, 1.35 * made, 0, 400)) continue } finally { this.slims = was; this.due = 0 } }\n      const t = Date.now(), g = typeof f === 'function' ? f() : f,")
open(f, 'w').write(s)
s = open('/tmp/m17/pmc52.py').read(); k = s.index("open(p,'w').write(s)")
s = s[:k] + '''# pmc53: every list also as it is (raw), for the first look (p39e.py); six lists for all searches together
r(".map(l => () => P.fitout(from(l)))", ".map(l => Object.assign(() => P.fitout(from(l)), { raw: () => from(l) }))")
r("return (m.mates > 1 ? d : m.mate === 1 && d.length > N ?", "return (!(m.mates > 1) && m.mate === 1 && d.length > N ?")
''' + s[k:]
open('/tmp/m17/pmc53.py', 'w').write(s)

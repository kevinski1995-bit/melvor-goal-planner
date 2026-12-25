# p32e.py <js folder>: every attempt of refit is cleared of what it gathers for nothing right away (excess, an eighth of the time the attempt took, 1 to 8 s): the first plan of + Masteries 99 fell from 6190 to 6153 h, that of all skills 99 from 1525.5 to 1523 h. Before, that was done once at the end, and attempts were compared with their waste
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r("const t = Date.now(), p = this.plan([...head, ...rest].map(x => ({ ...x }))), due = this.due;","const t = Date.now(), due = this.due; let p = this.plan([...head, ...rest].map(x => ({ ...x })));")
r("const w = ok ? p.T + (l < Infinity ? this.regain(p) : 0) : Infinity; this.temp = 4;","const all = p => p.T + (l < Infinity ? this.regain(p) : 0); let w = ok ? all(p) : Infinity; this.temp = 4; if (w < 1.01 * low && this.T.step && this.spilt(p) > 0.002 * p.T) { const q = this.excess(p, Math.max(1, Math.min(8, (Date.now() - t) / 8000))); if (q.T < p.T) { p = q; w = all(q) } }")
open(f,'w').write(s)
